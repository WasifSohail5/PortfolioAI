import os
import io
import json
import base64
import zipfile
import pandas as pd
import httpx
import uvicorn
from datetime import datetime, timezone
from typing import Optional
from fastapi import FastAPI, Query, HTTPException, UploadFile, File, Header, Request, Depends
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from jose import jwt, JWTError
from supabase import create_client, Client

load_dotenv()

# ── Env vars ────────────────────────────────────────────────────────
FB_APP_ID            = os.getenv("FB_APP_ID")
FB_APP_SECRET        = os.getenv("FB_APP_SECRET")
FB_REDIRECT_URI      = os.getenv("FB_REDIRECT_URI")
GH_CLIENT_ID         = os.getenv("GITHUB_CLIENT_ID")
GH_CLIENT_SECRET     = os.getenv("GITHUB_CLIENT_SECRET")
GH_CALLBACK_URL      = os.getenv("CALLBACK_URL", "http://localhost:8000/api/integrations/github/callback")
FRONTEND_URL         = os.getenv("FRONTEND_URL", "http://localhost:5173")
ANTHROPIC_API_KEY    = os.getenv("ANTHROPIC_API_KEY")
SUPABASE_URL         = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")
SUPABASE_JWT_SECRET  = os.getenv("SUPABASE_JWT_SECRET")

# ── Supabase client ─────────────────────────────────────────────────
sb: Optional[Client] = None
if SUPABASE_URL and SUPABASE_SERVICE_KEY:
    sb = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

# ── App setup ───────────────────────────────────────────────────────
app = FastAPI(title="PortfolioAI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Auth dependency ─────────────────────────────────────────────────
async def get_current_user(authorization: Optional[str] = Header(None)) -> dict:
    """Verify Supabase JWT and return user info."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization header missing")

    token = authorization.split(" ", 1)[1]

    if not SUPABASE_JWT_SECRET:
        raise HTTPException(status_code=500, detail="SUPABASE_JWT_SECRET not configured")

    try:
        payload = jwt.decode(
            token,
            SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            audience="authenticated",
        )
        return {
            "id":    payload.get("sub"),
            "email": payload.get("email"),
        }
    except JWTError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")


def require_supabase():
    if not sb:
        raise HTTPException(status_code=500, detail="Supabase not configured")


# ─────────────────────────────────────────────────────────────────────
# HEALTH
# ─────────────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {
        "status":   "PortfolioAI Backend Running",
        "supabase": bool(sb),
        "ai":       bool(ANTHROPIC_API_KEY),
    }


# ─────────────────────────────────────────────────────────────────────
# OAUTH — FACEBOOK
# ─────────────────────────────────────────────────────────────────────

@app.get("/api/auth/facebook/login")
async def facebook_login():
    url = (
        f"https://www.facebook.com/v18.0/dialog/oauth"
        f"?client_id={FB_APP_ID}&redirect_uri={FB_REDIRECT_URI}"
        f"&scope=public_profile,email&response_type=code"
    )
    return RedirectResponse(url)


@app.get("/api/integrations/facebook/callback")
async def facebook_callback(code: str = Query(None)):
    if not code:
        return RedirectResponse(f"{FRONTEND_URL}/data-sources?integration=facebook&status=error")
    async with httpx.AsyncClient() as client:
        tok = await client.get(
            "https://graph.facebook.com/v18.0/oauth/access_token",
            params={"client_id": FB_APP_ID, "client_secret": FB_APP_SECRET,
                    "redirect_uri": FB_REDIRECT_URI, "code": code},
        )
        token = tok.json().get("access_token")
        u = await client.get(
            f"https://graph.facebook.com/v18.0/me?fields=id,name,email,picture&access_token={token}"
        )
        ud = u.json()
    clean = {"id": ud.get("id"), "name": ud.get("name"), "email": ud.get("email"),
             "picture": ud.get("picture", {}).get("data", {}).get("url")}
    encoded = base64.urlsafe_b64encode(json.dumps(clean).encode()).decode()
    return RedirectResponse(f"{FRONTEND_URL}/data-sources?integration=facebook&status=success&data={encoded}")


# ─────────────────────────────────────────────────────────────────────
# OAUTH — GITHUB
# ─────────────────────────────────────────────────────────────────────

@app.get("/api/auth/github/login")
async def github_login():
    url = (
        f"https://github.com/login/oauth/authorize"
        f"?client_id={GH_CLIENT_ID}&redirect_uri={GH_CALLBACK_URL}&scope=user,repo"
    )
    return RedirectResponse(url)


@app.get("/api/integrations/github/callback")
async def github_callback(code: str = Query(None)):
    if not code:
        return RedirectResponse(f"{FRONTEND_URL}/data-sources?integration=github&status=error")
    async with httpx.AsyncClient() as client:
        tok = await client.post(
            "https://github.com/login/oauth/access_token",
            data={"client_id": GH_CLIENT_ID, "client_secret": GH_CLIENT_SECRET, "code": code},
            headers={"Accept": "application/json"},
        )
        token = tok.json().get("access_token")
        u = await client.get("https://api.github.com/user", headers={"Authorization": f"token {token}"})
        ud = u.json()
        r = await client.get(
            "https://api.github.com/user/repos?affiliation=owner&sort=updated&per_page=10",
            headers={"Authorization": f"token {token}"},
        )
        raw = r.json()
    repos = [
        {"name": x.get("name"), "description": x.get("description") or "",
         "url": x.get("html_url"), "stars": x.get("stargazers_count", 0),
         "language": x.get("language") or "", "topics": x.get("topics", [])}
        for x in raw if not x.get("fork")
    ]
    clean = {"username": ud.get("login"), "name": ud.get("name"),
             "bio": ud.get("bio") or "", "avatar": ud.get("avatar_url"),
             "repos": repos, "public_repos": ud.get("public_repos", 0)}
    encoded = base64.urlsafe_b64encode(json.dumps(clean).encode()).decode()
    return RedirectResponse(f"{FRONTEND_URL}/data-sources?integration=github&status=success&data={encoded}")


# ─────────────────────────────────────────────────────────────────────
# LINKEDIN ZIP
# ─────────────────────────────────────────────────────────────────────

@app.post("/api/integrations/linkedin/upload")
async def linkedin_upload(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".zip"):
        raise HTTPException(status_code=400, detail="Sirf ZIP file upload karein")
    try:
        contents = await file.read()
        zip_data = {}
        with zipfile.ZipFile(io.BytesIO(contents)) as z:
            for csv_file in [f for f in z.namelist() if f.endswith(".csv")]:
                with z.open(csv_file) as f:
                    df = pd.read_csv(f).fillna("")
                    zip_data[csv_file] = df.to_dict(orient="records")
        return {"status": "success", "source": "linkedin", "data": zip_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing error: {str(e)}")


# ─────────────────────────────────────────────────────────────────────
# CV UPLOAD
# ─────────────────────────────────────────────────────────────────────

@app.post("/api/cv/upload")
async def cv_upload(file: UploadFile = File(...)):
    filename = file.filename.lower()
    if not (filename.endswith(".pdf") or filename.endswith(".docx")):
        raise HTTPException(status_code=400, detail="Sirf PDF ya DOCX file upload karein")
    try:
        contents = await file.read()
        text = ""
        if filename.endswith(".pdf"):
            import pdfplumber
            with pdfplumber.open(io.BytesIO(contents)) as pdf:
                for page in pdf.pages:
                    if t := page.extract_text():
                        text += t + "\n"
        else:
            from docx import Document
            doc = Document(io.BytesIO(contents))
            for p in doc.paragraphs:
                if p.text.strip():
                    text += p.text + "\n"
        return {"status": "success", "filename": file.filename, "text": text.strip()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"CV processing error: {str(e)}")


# ─────────────────────────────────────────────────────────────────────
# AI GENERATE
# ─────────────────────────────────────────────────────────────────────

class GenerateRequest(BaseModel):
    user_data:    dict
    builder_opts: dict


@app.post("/api/portfolio/generate")
async def generate_portfolio(req: GenerateRequest):
    if not ANTHROPIC_API_KEY:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not set")

    user, opts = req.user_data, req.builder_opts
    name   = user.get("name", "Developer")
    bio    = user.get("bio", "")
    skills = user.get("skills", [])
    repos  = user.get("repos", [])

    repos_text = "\n".join([
        f"- {r.get('name')}: {r.get('description', '')} ({r.get('language', '')})"
        for r in repos[:8]
    ]) if repos else "No repos provided"

    prompt = f"""Generate professional portfolio website content as JSON.

User info:
- Name: {name}
- Bio: {bio or "Not provided"}
- Skills: {", ".join(skills) if skills else "Not provided"}
- Repos:
{repos_text}
- Template: {opts.get("template", "minimalist")}

Return ONLY this JSON (no markdown):
{{
  "hero_title":      "Name + catchy developer title",
  "hero_subtitle":   "2-line professional tagline",
  "about":           "3-4 sentences professional bio in first person",
  "skills_summary":  "1-2 sentences about technical expertise",
  "skills":          ["skill1", "skill2", ...],
  "projects": [
    {{"name": "project", "description": "2-3 sentences", "tech": ["t1","t2"], "highlight": "key achievement"}}
  ],
  "contact_message": "2-sentence invitation to connect"
}}

Rules: Write in first person. Be professional. If data missing, make reasonable assumptions.
"""

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            res = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={"x-api-key": ANTHROPIC_API_KEY,
                         "anthropic-version": "2023-06-01",
                         "content-type": "application/json"},
                json={"model": "claude-sonnet-4-20250514", "max_tokens": 1500,
                      "messages": [{"role": "user", "content": prompt}]},
            )
            data = res.json()
            content = data["content"][0]["text"]
            portfolio = json.loads(content)
            return {"status": "success", "portfolio": portfolio}
    except json.JSONDecodeError:
        return {"status": "success", "portfolio": {"raw": content}}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")


# ─────────────────────────────────────────────────────────────────────
# 🆕 PORTFOLIO CRUD
# ─────────────────────────────────────────────────────────────────────

class PortfolioUpdate(BaseModel):
    template:    Optional[str]  = None
    ai_content:  Optional[dict] = None
    raw_cv_data: Optional[dict] = None


@app.get("/api/portfolio/me")
async def get_my_portfolio(current_user: dict = Depends(get_current_user)):
    """Current user ka portfolio + profile."""
    require_supabase()
    user_id = current_user["id"]

    portfolio = sb.table("portfolios").select("*").eq("user_id", user_id).single().execute()
    profile   = sb.table("profiles").select("*").eq("id", user_id).single().execute()

    return {
        "portfolio": portfolio.data,
        "profile":   profile.data,
    }


@app.put("/api/portfolio/update")
async def update_my_portfolio(req: PortfolioUpdate, current_user: dict = Depends(get_current_user)):
    """Portfolio update karo."""
    require_supabase()
    user_id = current_user["id"]

    update_data = {k: v for k, v in req.dict().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()

    res = sb.table("portfolios").update(update_data).eq("user_id", user_id).execute()
    return {"status": "success", "portfolio": res.data[0] if res.data else None}


@app.post("/api/portfolio/publish")
async def publish_portfolio(current_user: dict = Depends(get_current_user)):
    """Portfolio ko publish ya unpublish karo (toggle)."""
    require_supabase()
    user_id = current_user["id"]

    current = sb.table("portfolios").select("is_published").eq("user_id", user_id).single().execute()
    new_status = not (current.data.get("is_published") if current.data else False)

    res = sb.table("portfolios").update({
        "is_published": new_status,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }).eq("user_id", user_id).execute()

    return {"status": "success", "is_published": new_status}


@app.get("/api/portfolio/public/{username}")
async def get_public_portfolio(username: str):
    """Public portfolio view — kisi ka bhi dekho username se."""
    require_supabase()

    profile = sb.table("profiles").select("*").eq("username", username).single().execute()
    if not profile.data:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    portfolio = sb.table("portfolios").select("*").eq("user_id", profile.data["id"]).single().execute()
    if not portfolio.data or not portfolio.data.get("is_published"):
        raise HTTPException(status_code=404, detail="Portfolio not published")

    return {
        "profile":   profile.data,
        "portfolio": portfolio.data,
    }


# ─────────────────────────────────────────────────────────────────────
# 🆕 ANALYTICS
# ─────────────────────────────────────────────────────────────────────

class TrackViewRequest(BaseModel):
    username: str
    source:   Optional[str] = "Direct"


@app.post("/api/analytics/track")
async def track_view(req: TrackViewRequest, request: Request):
    """Portfolio view log karo (public — anyone)."""
    require_supabase()

    profile = sb.table("profiles").select("id").eq("username", req.username).single().execute()
    if not profile.data:
        raise HTTPException(status_code=404, detail="Profile not found")

    portfolio = sb.table("portfolios").select("id, user_id").eq("user_id", profile.data["id"]).single().execute()
    if not portfolio.data:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    # Get IP + country
    client_ip = request.client.host if request.client else "unknown"
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        client_ip = forwarded.split(",")[0].strip()

    country = "Unknown"
    if client_ip not in ("unknown", "127.0.0.1", "localhost"):
        try:
            async with httpx.AsyncClient(timeout=2) as c:
                geo = await c.get(f"http://ip-api.com/json/{client_ip}?fields=country")
                country = geo.json().get("country", "Unknown")
        except:
            pass

    sb.table("portfolio_views").insert({
        "portfolio_id": portfolio.data["id"],
        "viewer_ip":    client_ip,
        "country":      country,
        "source":       req.source,
    }).execute()

    return {"status": "success"}


@app.get("/api/analytics/me")
async def get_my_analytics(current_user: dict = Depends(get_current_user)):
    """Current user ke analytics."""
    require_supabase()
    user_id = current_user["id"]

    portfolio = sb.table("portfolios").select("id").eq("user_id", user_id).single().execute()
    if not portfolio.data:
        return {"views": [], "stats": {"total": 0, "unique": 0, "countries": [], "sources": []}}

    views = sb.table("portfolio_views").select("*").eq("portfolio_id", portfolio.data["id"]).order("viewed_at", desc=True).execute()
    rows = views.data or []

    # Aggregate stats
    unique_ips    = list({v["viewer_ip"] for v in rows if v.get("viewer_ip")})
    countries_map = {}
    sources_map   = {}
    for v in rows:
        c = v.get("country") or "Unknown"
        s = v.get("source") or "Direct"
        countries_map[c] = countries_map.get(c, 0) + 1
        sources_map[s]   = sources_map.get(s, 0) + 1

    return {
        "views": rows,
        "stats": {
            "total":     len(rows),
            "unique":    len(unique_ips),
            "countries": [{"name": k, "count": v} for k, v in sorted(countries_map.items(), key=lambda x: -x[1])[:10]],
            "sources":   [{"name": k, "count": v} for k, v in sorted(sources_map.items(), key=lambda x: -x[1])[:10]],
        },
    }


# ─────────────────────────────────────────────────────────────────────
# 🆕 DEPLOY
# ─────────────────────────────────────────────────────────────────────

@app.post("/api/deploy")
async def deploy_portfolio(current_user: dict = Depends(get_current_user)):
    """Portfolio deploy karo — abhi placeholder, baad mein Vercel/Cloudflare add karenge."""
    require_supabase()
    user_id = current_user["id"]

    profile = sb.table("profiles").select("username").eq("id", user_id).single().execute()
    if not profile.data or not profile.data.get("username"):
        raise HTTPException(status_code=400, detail="Pehle Settings se username set karo")

    username    = profile.data["username"]
    deployed_at = datetime.now(timezone.utc).isoformat()
    deploy_url  = f"{FRONTEND_URL}/portfolio/{username}"

    # Save deployment info in ai_content JSONB
    current = sb.table("portfolios").select("ai_content").eq("user_id", user_id).single().execute()
    ai_content = (current.data.get("ai_content") if current.data else None) or {}
    ai_content["deployment"] = {
        "deployed_at": deployed_at,
        "url":         deploy_url,
        "status":      "deployed",
    }

    sb.table("portfolios").update({
        "ai_content":   ai_content,
        "is_published": True,
        "updated_at":   deployed_at,
    }).eq("user_id", user_id).execute()

    return {
        "status":      "success",
        "url":         deploy_url,
        "deployed_at": deployed_at,
        "message":     "Portfolio published successfully!",
    }


@app.get("/api/deploy/status")
async def deploy_status(current_user: dict = Depends(get_current_user)):
    """Current deployment status."""
    require_supabase()
    user_id = current_user["id"]

    portfolio = sb.table("portfolios").select("is_published, ai_content, updated_at").eq("user_id", user_id).single().execute()
    if not portfolio.data:
        return {"deployed": False}

    deployment = (portfolio.data.get("ai_content") or {}).get("deployment", {})
    return {
        "deployed":     portfolio.data.get("is_published", False),
        "url":          deployment.get("url"),
        "deployed_at":  deployment.get("deployed_at"),
        "last_updated": portfolio.data.get("updated_at"),
    }


# ─────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
