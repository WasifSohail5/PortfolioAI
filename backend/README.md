# PortfolioAI — Backend Setup

## Required .env Variables

Sare keys yahan se nikalo:

### Supabase
**Dashboard → Settings → API:**
- `SUPABASE_URL` — Project URL
- `SUPABASE_SERVICE_KEY` — `service_role` key (⚠️ secret, only on backend)
- `SUPABASE_JWT_SECRET` — JWT Secret (scroll down on same page)

### Anthropic
**console.anthropic.com → API Keys:**
- `ANTHROPIC_API_KEY`

### GitHub OAuth
**github.com/settings/developers → New OAuth App:**
- Homepage: `http://localhost:5173`
- Callback: `http://localhost:8000/api/integrations/github/callback`
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`

### Facebook OAuth
**developers.facebook.com → My Apps → New App:**
- Redirect URI: `http://localhost:8000/api/integrations/facebook/callback`
- `FB_APP_ID`, `FB_APP_SECRET`

---

## Install + Run

```bash
cd backend
pip install -r requirement.txt
cp .env.example .env
# .env mein apni keys daalo
uvicorn main:app --reload --port 8000
```

---

## API Endpoints

### Public (no auth)
| Method | Path | Description |
|---|---|---|
| GET | `/` | Health check |
| GET | `/api/auth/github/login` | GitHub OAuth start |
| GET | `/api/auth/facebook/login` | Facebook OAuth start |
| POST | `/api/integrations/linkedin/upload` | LinkedIn ZIP upload |
| POST | `/api/cv/upload` | CV (PDF/DOCX) upload |
| POST | `/api/portfolio/generate` | AI generate portfolio |
| GET | `/api/portfolio/public/{username}` | View public portfolio |
| POST | `/api/analytics/track` | Log a portfolio view |

### Protected (requires Bearer token)
| Method | Path | Description |
|---|---|---|
| GET | `/api/portfolio/me` | Get own portfolio |
| PUT | `/api/portfolio/update` | Update portfolio |
| POST | `/api/portfolio/publish` | Toggle publish |
| GET | `/api/analytics/me` | Get own analytics |
| POST | `/api/deploy` | Deploy portfolio |
| GET | `/api/deploy/status` | Check deploy status |
