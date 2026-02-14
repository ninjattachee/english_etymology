import { useState, useRef } from "react";

export default function EnglishEtymology() {
  const [inputWord, setInputWord] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const inputRef = useRef(null);

  const exampleWords = [
    "serendipity",
    "salary",
    "muscle",
    "disaster",
    "assassin",
  ];

  const fetchEtymology = async (word) => {
    if (!word.trim()) return;
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const apiBase = process.env.REACT_APP_API_URL || "";
      const response = await fetch(`${apiBase}/api/etymology`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: word.trim() }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const errMsg =
          typeof errData.error === "string"
            ? errData.error
            : errData.error?.message || JSON.stringify(errData.error) || "Request failed";
        throw new Error(errMsg);
      }

      const parsed = await response.json();
      setData(parsed);
      setHistory((prev) =>
        [word.trim(), ...prev.filter((w) => w !== word.trim())].slice(0, 8),
      );
    } catch (err) {
      let msg = err?.message;
      if (typeof msg !== "string") msg = String(msg);
      if (msg?.includes("Failed to fetch") || err?.name === "TypeError") {
        msg = "Can't reach the API server. Make sure you ran `pnpm start` (which starts both server and app).";
      } else if (!msg || msg === "[object Object]") {
        msg = "Couldn't decode that word's history. Try again!";
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => fetchEtymology(inputWord);
  const handleKey = (e) => e.key === "Enter" && handleSubmit();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f0e0c",
        fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, serif",
        color: "#e8dcc8",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; }
        .guru-input {
          background: transparent;
          border: none;
          border-bottom: 2px solid #c9a96e;
          color: #f0e6cc;
          font-size: 1.6rem;
          font-family: 'Playfair Display', serif;
          padding: 0.4rem 0;
          width: 100%;
          outline: none;
          letter-spacing: 0.06em;
        }
        .guru-input::placeholder { color: #6b5e45; }
        .guru-btn {
          background: #c9a96e;
          color: #0f0e0c;
          border: none;
          padding: 0.7rem 2rem;
          font-size: 1rem;
          font-family: 'Crimson Text', serif;
          font-weight: 600;
          letter-spacing: 0.12em;
          cursor: pointer;
          text-transform: uppercase;
          transition: all 0.2s;
        }
        .guru-btn:hover { background: #e8c87e; }
        .tag-btn {
          background: transparent;
          border: 1px solid #4a3f2e;
          color: #9a8560;
          padding: 0.3rem 0.9rem;
          font-family: 'Crimson Text', serif;
          font-size: 0.9rem;
          cursor: pointer;
          letter-spacing: 0.05em;
          transition: all 0.18s;
          border-radius: 2px;
        }
        .tag-btn:hover { border-color: #c9a96e; color: #c9a96e; }
        .hist-btn {
          background: transparent;
          border: none;
          color: #7a6b50;
          font-family: 'Crimson Text', serif;
          font-size: 0.95rem;
          cursor: pointer;
          padding: 0.15rem 0;
          letter-spacing: 0.04em;
          text-align: left;
          transition: color 0.15s;
        }
        .hist-btn:hover { color: #c9a96e; }
        .timeline-item {
          position: relative;
          padding-left: 1.6rem;
          padding-bottom: 1.4rem;
        }
        .timeline-item::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0.45rem;
          width: 9px; height: 9px;
          border-radius: 50%;
          background: #c9a96e;
          box-shadow: 0 0 8px #c9a96e66;
        }
        .timeline-item::after {
          content: '';
          position: absolute;
          left: 4px;
          top: 1.1rem;
          bottom: 0;
          width: 1px;
          background: linear-gradient(#c9a96e44, transparent);
        }
        .timeline-item:last-child::after { display: none; }
        .section-label {
          font-family: 'Crimson Text', serif;
          font-size: 0.72rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #7a6b50;
          margin-bottom: 0.6rem;
        }
        .divider { border: none; border-top: 1px solid #2a2520; margin: 1.2rem 0; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .fade-in { animation: fadeIn 0.5s ease forwards; }
        .spinner {
          width: 2.2rem; height: 2.2rem;
          border: 2px solid #3a3020;
          border-top-color: #c9a96e;
          border-radius: 50%;
          animation: spin 0.9s linear infinite;
          margin: 0 auto;
        }
        .word-chip {
          display: inline-block;
          background: #1f1b14;
          border: 1px solid #3a3020;
          color: #c9a96e;
          padding: 0.2rem 0.7rem;
          font-family: 'Playfair Display', serif;
          font-size: 0.85rem;
          font-style: italic;
          margin: 0.2rem;
          border-radius: 2px;
        }
      `}</style>

      {/* Header */}
      <div
        style={{
          borderBottom: "1px solid #2a2520",
          padding: "1.8rem 2rem 1.4rem",
        }}
      >
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "1rem" }}>
            <h1
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "2.2rem",
                fontWeight: 700,
                color: "#e8dcc8",
                letterSpacing: "0.02em",
              }}
            >
              English Etymology
            </h1>
          </div>
          <p
            style={{
              color: "#6b5e45",
              fontFamily: "'Crimson Text', serif",
              fontSize: "0.95rem",
              marginTop: "0.3rem",
              letterSpacing: "0.04em",
            }}
          >
            Trace any word through time — from its ancient roots to modern
            meaning
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "2rem" }}>
        {/* Search */}
        <div
          style={{
            display: "flex",
            gap: "1rem",
            alignItems: "flex-end",
            marginBottom: "1rem",
          }}
        >
          <div style={{ flex: 1 }}>
            <label className="section-label">Enter a word</label>
            <input
              ref={inputRef}
              className="guru-input"
              placeholder="e.g. paradise, tragedy, window…"
              value={inputWord}
              onChange={(e) => setInputWord(e.target.value)}
              onKeyDown={handleKey}
            />
          </div>
          <button
            className="guru-btn"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "…" : "Trace"}
          </button>
        </div>

        {/* Example words */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
            marginBottom: "1.8rem",
          }}
        >
          {exampleWords.map((w) => (
            <button
              key={w}
              className="tag-btn"
              onClick={() => {
                setInputWord(w);
                fetchEtymology(w);
              }}
            >
              {w}
            </button>
          ))}
        </div>

        {/* History sidebar row */}
        {history.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: "0.8rem",
              flexWrap: "wrap",
              marginBottom: "1.6rem",
              paddingBottom: "1.4rem",
              borderBottom: "1px solid #2a2520",
            }}
          >
            <span className="section-label" style={{ alignSelf: "center" }}>
              Recent:
            </span>
            {history.map((w) => (
              <button
                key={w}
                className="hist-btn"
                onClick={() => {
                  setInputWord(w);
                  fetchEtymology(w);
                }}
              >
                {w}
              </button>
            ))}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: "center", padding: "3rem" }}>
            <div className="spinner" />
            <p
              style={{
                color: "#6b5e45",
                fontFamily: "'Crimson Text', serif",
                fontStyle: "italic",
                marginTop: "1rem",
                fontSize: "1.05rem",
              }}
            >
              Consulting the archives…
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            style={{
              background: "#1a1410",
              border: "1px solid #5a2020",
              padding: "1.2rem 1.5rem",
              color: "#c06060",
              fontFamily: "'Crimson Text', serif",
              fontSize: "1.05rem",
            }}
          >
            {error}
          </div>
        )}

        {/* Result */}
        {data && !loading && (
          <div className="fade-in">
            {/* Word title */}
            <div style={{ marginBottom: "1.6rem" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: "1.2rem",
                  flexWrap: "wrap",
                }}
              >
                <h2
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "3rem",
                    fontWeight: 700,
                    color: "#f0e6cc",
                    letterSpacing: "0.01em",
                  }}
                >
                  {data.word}
                </h2>
                <span
                  style={{
                    color: "#9a8560",
                    fontFamily: "'Crimson Text', serif",
                    fontSize: "1.2rem",
                    fontStyle: "italic",
                  }}
                >
                  {data.pronunciation}
                </span>
                <span
                  style={{
                    background: "#1f1b14",
                    border: "1px solid #3a3020",
                    color: "#7a6b50",
                    padding: "0.15rem 0.6rem",
                    fontSize: "0.8rem",
                    fontFamily: "'Crimson Text', serif",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  {data.partOfSpeech}
                </span>
              </div>
              <p
                style={{
                  fontFamily: "'Crimson Text', serif",
                  fontSize: "1.15rem",
                  color: "#b8a888",
                  marginTop: "0.5rem",
                  lineHeight: 1.5,
                  fontStyle: "italic",
                }}
              >
                {data.shortDef}
              </p>
            </div>

            <hr className="divider" />

            {/* Origin */}
            <div style={{ marginBottom: "1.6rem" }}>
              <p className="section-label">Origin</p>
              <div
                style={{
                  background: "#141210",
                  border: "1px solid #2a2520",
                  padding: "1rem 1.3rem",
                  display: "flex",
                  gap: "2rem",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <p
                    style={{
                      color: "#6b5e45",
                      fontSize: "0.78rem",
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      fontFamily: "'Crimson Text', serif",
                      marginBottom: "0.2rem",
                    }}
                  >
                    Language
                  </p>
                  <p
                    style={{
                      color: "#c9a96e",
                      fontFamily: "'Playfair Display', serif",
                      fontSize: "1.05rem",
                    }}
                  >
                    {data.origin?.language}
                  </p>
                </div>
                <div>
                  <p
                    style={{
                      color: "#6b5e45",
                      fontSize: "0.78rem",
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      fontFamily: "'Crimson Text', serif",
                      marginBottom: "0.2rem",
                    }}
                  >
                    Root Word
                  </p>
                  <p
                    style={{
                      color: "#f0e6cc",
                      fontFamily: "'Playfair Display', serif",
                      fontSize: "1.05rem",
                      fontStyle: "italic",
                    }}
                  >
                    {data.origin?.rootWord}
                  </p>
                </div>
                <div>
                  <p
                    style={{
                      color: "#6b5e45",
                      fontSize: "0.78rem",
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      fontFamily: "'Crimson Text', serif",
                      marginBottom: "0.2rem",
                    }}
                  >
                    Original Meaning
                  </p>
                  <p
                    style={{
                      color: "#b8a888",
                      fontFamily: "'Crimson Text', serif",
                      fontSize: "1.05rem",
                    }}
                  >
                    {data.origin?.rootMeaning}
                  </p>
                </div>
              </div>
            </div>

            {/* Timeline */}
            {data.timeline?.length > 0 && (
              <div style={{ marginBottom: "1.6rem" }}>
                <p className="section-label">Through History</p>
                <div style={{ paddingTop: "0.4rem" }}>
                  {data.timeline.map((t, i) => (
                    <div key={i} className="timeline-item">
                      <div
                        style={{
                          display: "flex",
                          gap: "0.8rem",
                          alignItems: "baseline",
                          flexWrap: "wrap",
                          marginBottom: "0.2rem",
                        }}
                      >
                        <span
                          style={{
                            color: "#c9a96e",
                            fontFamily: "'Crimson Text', serif",
                            fontSize: "0.9rem",
                            letterSpacing: "0.06em",
                          }}
                        >
                          {t.period}
                        </span>
                        <span
                          style={{
                            color: "#6b5e45",
                            fontSize: "0.8rem",
                            fontFamily: "'Crimson Text', serif",
                          }}
                        >
                          ·
                        </span>
                        <span
                          style={{
                            color: "#7a6b50",
                            fontFamily: "'Crimson Text', serif",
                            fontSize: "0.88rem",
                          }}
                        >
                          {t.language}
                        </span>
                        <span
                          style={{
                            color: "#f0e6cc",
                            fontFamily: "'Playfair Display', serif",
                            fontStyle: "italic",
                            fontSize: "1rem",
                          }}
                        >
                          {t.form}
                        </span>
                      </div>
                      <p
                        style={{
                          color: "#9a8870",
                          fontFamily: "'Crimson Text', serif",
                          fontSize: "0.98rem",
                          lineHeight: 1.45,
                        }}
                      >
                        {t.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <hr className="divider" />

            {/* Related + Cognates */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1.5rem",
                marginBottom: "1.6rem",
              }}
            >
              {data.relatedWords?.length > 0 && (
                <div>
                  <p className="section-label">Related Words</p>
                  <div>
                    {data.relatedWords.map((w) => (
                      <span key={w} className="word-chip">
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {data.cognates?.length > 0 && (
                <div>
                  <p className="section-label">Cognates</p>
                  <div>
                    {data.cognates.map((c) => (
                      <span key={c} className="word-chip">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Fun fact */}
            {data.funFact && (
              <div
                style={{
                  background: "#14120e",
                  borderLeft: "3px solid #c9a96e",
                  padding: "1rem 1.3rem",
                  marginBottom: "1.4rem",
                }}
              >
                <p className="section-label">Did you know?</p>
                <p
                  style={{
                    color: "#c8b890",
                    fontFamily: "'Crimson Text', serif",
                    fontSize: "1.05rem",
                    lineHeight: 1.6,
                    fontStyle: "italic",
                  }}
                >
                  {data.funFact}
                </p>
              </div>
            )}

            {/* Usage example */}
            {data.usageExample && (
              <div>
                <p className="section-label">In use today</p>
                <p
                  style={{
                    color: "#9a8870",
                    fontFamily: "'Crimson Text', serif",
                    fontSize: "1.05rem",
                    lineHeight: 1.6,
                  }}
                >
                  "{data.usageExample}"
                </p>
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!loading && !data && !error && (
          <div
            style={{ textAlign: "center", padding: "3rem 0", color: "#3a3020" }}
          >
            <div
              style={{ fontSize: "3rem", marginBottom: "0.8rem", opacity: 0.4 }}
            >
              ⚜
            </div>
            <p
              style={{
                fontFamily: "'Playfair Display', serif",
                fontStyle: "italic",
                fontSize: "1.15rem",
              }}
            >
              Every word carries centuries of human story
            </p>
            <p
              style={{
                fontFamily: "'Crimson Text', serif",
                fontSize: "0.9rem",
                marginTop: "0.4rem",
                color: "#2a2018",
              }}
            >
              Type a word above to begin your journey
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
