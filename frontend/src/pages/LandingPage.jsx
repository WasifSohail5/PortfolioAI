import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Play,
  ExternalLink,
  Zap,
  Users,
  Clock,
  Globe,
} from "lucide-react";

const GithubIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
);
import PublicNavbar from "../components/layout/PublicNavbar";
import Footer from "../components/layout/Footer";

const stats = [
  { value: "12,000+", label: "Active Users", icon: Users },
  { value: "95%", label: "Success Rate", icon: Zap },
  { value: "60 sec", label: "Avg Build Time", icon: Clock },
  { value: "20+", label: "Templates", icon: Globe },
];

const projects = [
  { name: "E-Commerce App", tech: "React • Node.js" },
  { name: "Portfolio Generator", tech: "Next.js • Prisma" },
  { name: "AI Chatbot", tech: "Python • FastAPI" },
];

const universities = ["FAST", "NUST", "LUMS", "IBA", "UET", "COMSATS"];

export default function LandingPage() {
  const [email, setEmail] = useState("");

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh" }}>
      <PublicNavbar />

      {/* Hero */}
      <section
        style={{
          paddingTop: 140,
          paddingBottom: 80,
          padding: "140px 20px 80px",
        }}
      >
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 60,
              alignItems: "center",
            }}
          >
            {/* Left content */}
            <div style={{ flex: "1 1 480px" }}>
              {/* Badge */}
              <div
                className="badge-green"
                style={{ marginBottom: 24, display: "inline-flex" }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "var(--accent)",
                  }}
                />
                Available for Projects • 2025
              </div>

              {/* Heading */}
              <h1
                style={{
                  fontFamily: "Syne, sans-serif",
                  fontWeight: 800,
                  fontSize: "clamp(42px, 6vw, 68px)",
                  lineHeight: 1.05,
                  color: "#fff",
                  marginBottom: 20,
                }}
              >
                Your Portfolio,
                <br />
                <span style={{ color: "var(--accent)" }}>Built by AI.</span>
                <br />
                In 60 Seconds.
              </h1>

              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: 16,
                  lineHeight: 1.7,
                  marginBottom: 36,
                  maxWidth: 480,
                }}
              >
                Upload your CV. Connect GitHub. Get a live portfolio website.
                <br />
                No design skill. No coding. No time wasted.
              </p>

              {/* CTA row */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    // background: "var(--bg-card)",
                    border: "1px solid var(--border-accent)",
                    borderRadius: 10,
                    overflow: "hidden",
                    // flex: "1 1 280px",
                    // maxWidth: 380,
                  }}
                >
                  {/* <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    style={{
                      border: "none",
                      borderRadius: 0,
                      flex: 1,
                      background: "transparent",
                    }}
                  /> */}
                  <Link
                    to="/register"
                    className="btn-primary1"
                    style={{
                      borderRadius: "0 8px 8px 0",
                      whiteSpace: "nowrap",
                      fontSize: 13,
                    }}
                  >
                    Generate My Portfolio <ArrowRight size={14} />
                  </Link>
                </div>
                <Link
                  to="/features"
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: 14,
                    fontWeight: 500,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "var(--accent)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "var(--text-secondary)")
                  }
                >
                  <Play size={14} fill="currentColor" /> See Examples
                </Link>
              </div>

              {/* Universities */}
              <div style={{ marginTop: 36 }}>
                <div
                  style={{
                    color: "var(--text-muted)",
                    fontSize: 12,
                    marginBottom: 10,
                  }}
                >
                  Trusted by students at:
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {universities.map((u) => (
                    <span
                      key={u}
                      style={{
                        background: "var(--bg-card)",
                        border: "1px solid var(--border)",
                        borderRadius: 6,
                        padding: "4px 10px",
                        fontSize: 12,
                        color: "var(--text-secondary)",
                        fontWeight: 600,
                      }}
                    >
                      {u}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Portfolio Preview */}
            <div style={{ flex: "1 1 360px", maxWidth: 540 }}>
              <div
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: 14,
                  overflow: "hidden",
                  boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
                }}
              >
                {/* Window bar */}
                <div
                  style={{
                    background: "#1a1a1a",
                    padding: "10px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "#ff5f57",
                    }}
                  />
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "#febc2e",
                    }}
                  />
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "#28c840",
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      background: "var(--bg-primary)",
                      borderRadius: 6,
                      padding: "4px 12px",
                      fontSize: 11,
                      color: "var(--text-muted)",
                      textAlign: "center",
                      margin: "0 12px",
                    }}
                  >
                    name.portfolioai.app
                  </div>
                </div>

                {/* Portfolio content */}
                <div style={{ padding: 24 }}>
                  <div
                    style={{
                      marginBottom: 4,
                      fontSize: 11,
                      color: "var(--accent)",
                      fontWeight: 600,
                    }}
                  >
                    AI-generated content →
                  </div>
                  <h3
                    style={{
                      fontFamily: "Syne, sans-serif",
                      fontWeight: 800,
                      fontSize: 22,
                      color: "#fff",
                      marginBottom: 4,
                    }}
                  >
                    Ali Hassan
                  </h3>
                  <div
                    style={{
                      color: "var(--text-secondary)",
                      fontSize: 13,
                      marginBottom: 14,
                    }}
                  >
                    Full-Stack Developer • 3 Years Experience
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 6,
                      flexWrap: "wrap",
                      marginBottom: 20,
                    }}
                  >
                    {["React", "Python", "Node.js", "MongoDB", "UI/UX"].map(
                      (s) => (
                        <span
                          key={s}
                          style={{
                            background: "rgba(204,255,0,0.1)",
                            color: "var(--accent)",
                            border: "1px solid rgba(204,255,0,0.2)",
                            borderRadius: 100,
                            padding: "2px 10px",
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        >
                          {s}
                        </span>
                      ),
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--text-muted)",
                      marginBottom: 8,
                    }}
                  >
                    Auto-detected skills →
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: 8,
                    }}
                  >
                    {projects.map((p) => (
                      <div
                        key={p.name}
                        style={{
                          background: "var(--bg-primary)",
                          border: "1px solid var(--border)",
                          borderRadius: 8,
                          padding: 12,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: "#fff",
                            marginBottom: 4,
                          }}
                        >
                          {p.name}
                        </div>
                        <div
                          style={{ fontSize: 10, color: "var(--text-muted)" }}
                        >
                          {p.tech}
                        </div>
                        <div
                          style={{
                            marginTop: 8,
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                            color: "var(--accent)",
                            fontSize: 10,
                          }}
                        >
                          <GithubIcon size={10} /> GitHub →
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section style={{ padding: "0 20px 80px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: 12,
              padding: "28px 40px",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-around",
              gap: 32,
            }}
          >
            {stats.map((s, i) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  style={{
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Icon size={18} color="var(--accent)" />
                  <div
                    style={{
                      fontFamily: "Syne, sans-serif",
                      fontWeight: 800,
                      fontSize: 32,
                      color: "#fff",
                      lineHeight: 1.1,
                    }}
                  >
                    {s.value}
                  </div>
                  <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                    {s.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Scroll indicator */}
      <div
        style={{
          textAlign: "center",
          padding: "0 0 40px",
          color: "var(--text-muted)",
          fontSize: 11,
          letterSpacing: 2,
        }}
      >
        ↓ SCROLL TO EXPLORE FEATURES ↓
      </div>

      <Footer />
    </div>
  );
}
