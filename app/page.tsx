"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  CHECK_ITEMS,
  SCREENING_QUESTIONS,
  CATEGORIES,
} from "./lib/checkItems";
import {
  SessionData,
  getAllSessions,
  saveSession,
  deleteSession,
  saveDraft,
  loadDraft,
  clearDraft,
  exportSessionAsJSON,
  importSessionsFromJSON,
  getTodayString,
} from "./lib/storage";
import {
  getCategoryScores,
  getTotalScore,
  getWeakCategories,
  getBarColor,
} from "./lib/scoring";

type View = "home" | "phase1" | "phase2" | "phase3" | "history" | "detail";

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [scores, setScores] = useState<Record<string, number>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [declaration, setDeclaration] = useState("");
  const [freeNote, setFreeNote] = useState("");
  const [actions, setActions] = useState(["", "", ""]);
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [detailSession, setDetailSession] = useState<SessionData | null>(null);
  const [toast, setToast] = useState("");
  const summaryRef = useRef<HTMLDivElement>(null);

  // Load sessions and draft on mount
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;

      setSessions(getAllSessions());
      const draft = loadDraft();
      if (draft) {
        if (draft.scores) setScores(draft.scores);
        if (draft.answers) setAnswers(draft.answers);
        if (draft.declaration) setDeclaration(draft.declaration);
        if (draft.freeNote) setFreeNote(draft.freeNote);
        if (draft.actions) setActions(draft.actions);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-save draft
  useEffect(() => {
    if (view === "phase1" || view === "phase2" || view === "phase3") {
      saveDraft({ scores, answers, declaration, freeNote, actions });
    }
  }, [scores, answers, declaration, freeNote, actions, view]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }, []);

  const handleStartNew = () => {
    setScores({});
    setAnswers({});
    setDeclaration("");
    setFreeNote("");
    setActions(["", "", ""]);
    clearDraft();
    setView("phase1");
  };

  const handleResume = () => {
    const draft = loadDraft();
    if (draft && draft.scores && Object.keys(draft.scores).length > 0) {
      setView("phase1");
    } else {
      handleStartNew();
    }
  };

  const handleSaveSession = () => {
    const today = getTodayString();
    const session: SessionData = {
      date: today,
      scores,
      answers,
      declaration,
      actions: actions.filter((a) => a.trim()),
      freeNote,
      timestamp: Date.now(),
    };
    saveSession(session);
    clearDraft();
    setSessions(getAllSessions());
    showToast("✅ 保存しました");
  };

  const handleDeleteSession = (date: string) => {
    if (confirm(`${date} の記録を削除しますか？`)) {
      deleteSession(date);
      setSessions(getAllSessions());
      showToast("🗑️ 削除しました");
    }
  };

  const handleExportJSON = (session: SessionData) => {
    exportSessionAsJSON(session);
    showToast("📥 JSONをダウンロードしました");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const count = await importSessionsFromJSON(file);
      setSessions(getAllSessions());
      showToast(`📤 ${count}件インポートしました`);
    } catch {
      showToast("⚠️ インポートに失敗しました");
    }
    e.target.value = "";
  };

  const handleExportImage = async () => {
    if (!summaryRef.current) return;
    try {
      const { default: html2canvas } = await import("html2canvas-pro");
      const canvas = await html2canvas(summaryRef.current, {
        backgroundColor: "#0d1117",
        scale: 2,
      });
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `scouter_${getTodayString()}.png`;
      a.click();
      showToast("🖼️ 画像を保存しました");
    } catch {
      showToast("⚠️ 画像生成に失敗しました");
    }
  };

  const handleViewDetail = (session: SessionData) => {
    setDetailSession(session);
    setView("detail");
  };

  const currentPhase = view === "phase1" ? 1 : view === "phase2" ? 2 : view === "phase3" ? 3 : 0;
  const totalScore = getTotalScore(scores);
  const catScores = getCategoryScores(scores);
  const weakCats = getWeakCategories(scores);

  return (
    <div className="page-wrapper">
      {/* Header */}
      <header className="header">
        <div className="container header-inner">
          <a
            className="header-logo"
            onClick={() => setView("home")}
            style={{ cursor: "pointer" }}
          >
            <div className="header-logo-icon">📊</div>
            <span className="header-logo-text">Substack Scouter</span>
          </a>
          <nav className="header-nav">
            <button
              className={`header-nav-btn ${view === "home" ? "active" : ""}`}
              onClick={() => setView("home")}
            >
              ホーム
            </button>
            <button
              className={`header-nav-btn ${view === "history" ? "active" : ""}`}
              onClick={() => { setSessions(getAllSessions()); setView("history"); }}
            >
              履歴
            </button>
          </nav>
        </div>
      </header>

      <main className="container" style={{ flex: 1, paddingBottom: 40 }}>
        {/* Phase Stepper */}
        {(view === "phase1" || view === "phase2" || view === "phase3") && (
          <div className="stepper fade-in">
            {[
              { n: 1, label: "チェック" },
              { n: 2, label: "スクリーニング" },
              { n: 3, label: "まとめ" },
            ].map((step, i) => (
              <div key={step.n} style={{ display: "flex", alignItems: "center" }}>
                <div
                  className={`stepper-step ${currentPhase === step.n ? "active" : ""} ${currentPhase > step.n ? "completed" : ""}`}
                >
                  <div className="stepper-dot">
                    {currentPhase > step.n ? "✓" : step.n}
                  </div>
                  <span>{step.label}</span>
                </div>
                {i < 2 && (
                  <div className={`stepper-line ${currentPhase > step.n ? "completed" : ""}`} />
                )}
              </div>
            ))}
          </div>
        )}

        {/* ===== HOME ===== */}
        {view === "home" && (
          <>
            <div className="hero fade-in">
              <h1 className="hero-title">
                <span className="hero-title-accent">Substack Scouter</span>
              </h1>
              <p className="hero-subtitle">
                昨日の自分を計測する「個」のスクリーニング。
                <br />
                セルフチェック → 深掘り → まとめ の3ステップで、
                今の自分のスタンスを言語化します。
              </p>
              <div className="hero-actions">
                <button className="btn btn-primary" onClick={handleStartNew}>
                  🆕 新しく始める
                </button>
                <button className="btn btn-secondary" onClick={handleResume}>
                  📝 続きから
                </button>
              </div>
            </div>

            {sessions.length > 0 && (
              <div className="section fade-in fade-in-delay-1">
                <h2 className="section-title">📊 最近の記録</h2>
                <div className="history-list">
                  {sessions.slice(0, 5).map((s) => (
                    <div
                      key={s.date}
                      className="history-item"
                      onClick={() => handleViewDetail(s)}
                    >
                      <span className="history-date">{s.date}</span>
                      <span className="history-score">
                        {getTotalScore(s.scores)} / 100
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ===== PHASE 1: Self-Check ===== */}
        {view === "phase1" && (
          <div className="section fade-in">
            <h2 className="section-title" style={{ marginBottom: 4 }}>
              Phase 1 — セルフチェック
            </h2>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 24 }}>
              各項目を5段階で評価してください。直感で構いません。
            </p>

            {(Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[]).map(
              (catKey) => {
                const cat = CATEGORIES[catKey];
                const items = CHECK_ITEMS.filter((i) => i.category === catKey);
                if (items.length === 0) return null;
                return (
                  <div key={catKey} className="card fade-in" style={{ marginBottom: 16 }}>
                    <div className="card-title">
                      {cat.emoji} {cat.label}
                    </div>
                    <div className="card-subtitle">
                      {items.length}項目
                    </div>
                    {items.map((item) => (
                      <div key={item.id} className="slider-group">
                        <div className="slider-label">{item.label}</div>
                        <div className="slider-desc">{item.description}</div>
                        <div className="slider-row">
                          <input
                            type="range"
                            min={1}
                            max={5}
                            step={1}
                            value={scores[item.id] || 3}
                            className="slider-input"
                            onChange={(e) =>
                              setScores((prev) => ({
                                ...prev,
                                [item.id]: Number(e.target.value),
                              }))
                            }
                          />
                          <span className="slider-value">
                            {scores[item.id] || 3}
                          </span>
                        </div>
                        <div className="slider-labels">
                          <span>全くできていない</span>
                          <span>完全にできている</span>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              }
            )}

            <div className="btn-group">
              <button className="btn btn-secondary" onClick={() => setView("home")}>
                ← 戻る
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  // Set defaults for unset scores
                  const filled = { ...scores };
                  CHECK_ITEMS.forEach((item) => {
                    if (!filled[item.id]) filled[item.id] = 3;
                  });
                  setScores(filled);
                  setView("phase2");
                }}
              >
                Phase 2 へ →
              </button>
            </div>
          </div>
        )}

        {/* ===== PHASE 2: Screening ===== */}
        {view === "phase2" && (
          <div className="section fade-in">
            <h2 className="section-title" style={{ marginBottom: 4 }}>
              Phase 2 — スクリーニング
            </h2>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 24 }}>
              Phase 1で気になった領域を中心に、思考を言語化してみましょう。
            </p>

            {weakCats.length > 0 && (
              <div
                className="card fade-in"
                style={{
                  marginBottom: 20,
                  borderColor: "rgba(247,129,102,0.3)",
                }}
              >
                <div className="card-title">
                  ⚠️ 重点領域
                </div>
                <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                  以下のカテゴリのスコアが低めです。特に意識して回答してみてください。
                </p>
                <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                  {weakCats.map((c) => (
                    <span key={c} className="highlight-tag">
                      {CATEGORIES[c].emoji} {CATEGORIES[c].label}（{catScores[c]}%）
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[]).map(
              (catKey) => {
                const cat = CATEGORIES[catKey];
                const qs = SCREENING_QUESTIONS.filter(
                  (q) => q.category === catKey
                );
                if (qs.length === 0) return null;
                const isWeak = weakCats.includes(catKey);
                return (
                  <div
                    key={catKey}
                    className="card fade-in"
                    style={{
                      marginBottom: 16,
                      borderColor: isWeak
                        ? "rgba(247,129,102,0.3)"
                        : undefined,
                    }}
                  >
                    <div className="card-title">
                      {cat.emoji} {cat.label}
                      {isWeak && (
                        <span className="highlight-tag">要注目</span>
                      )}
                    </div>
                    {qs.map((q) => (
                      <div key={q.id} className="textarea-group">
                        <div className="textarea-label">
                          💬 {q.question}
                        </div>
                        <textarea
                          className="textarea-input"
                          placeholder={q.placeholder}
                          value={answers[q.id] || ""}
                          onChange={(e) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: e.target.value,
                            }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                );
              }
            )}

            <div className="btn-group">
              <button
                className="btn btn-secondary"
                onClick={() => setView("phase1")}
              >
                ← Phase 1
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setView("phase3")}
              >
                まとめへ →
              </button>
            </div>
          </div>
        )}

        {/* ===== PHASE 3: Summary ===== */}
        {view === "phase3" && (
          <div className="section fade-in">
            <h2 className="section-title" style={{ marginBottom: 4 }}>
              Phase 3 — 自分はこうありたい
            </h2>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 24 }}>
              チェック結果を振り返り、今の自分のスタンスを宣言しましょう。
            </p>

            {/* Summary Card (exportable) */}
            <div ref={summaryRef} className="summary-card fade-in">
              <div className="summary-header">
                <div className="summary-date">📅 {getTodayString()}</div>
                <div className="summary-score">{totalScore}</div>
                <div className="summary-score-label">/ 100</div>
              </div>

              <div className="summary-bars">
                {(Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[]).map(
                  (catKey) => {
                    const cat = CATEGORIES[catKey];
                    const pct = catScores[catKey];
                    return (
                      <div key={catKey} className="summary-bar-item">
                        <span className="summary-bar-label">
                          {cat.emoji} {cat.label}
                        </span>
                        <div className="summary-bar-track">
                          <div
                            className="summary-bar-fill"
                            style={{
                              width: `${pct}%`,
                              background: getBarColor(pct),
                            }}
                          />
                        </div>
                        <span
                          className="summary-bar-value"
                          style={{ color: getBarColor(pct) }}
                        >
                          {pct}%
                        </span>
                      </div>
                    );
                  }
                )}
              </div>

              {/* Declaration */}
              <div className="summary-section">
                <div className="summary-section-title">💬 今日の宣言</div>
                <textarea
                  className="textarea-input"
                  placeholder="私は＿＿を大切にし、＿＿は手放す。"
                  value={declaration}
                  onChange={(e) => setDeclaration(e.target.value)}
                  style={{ minHeight: 80 }}
                />
                <div className="textarea-hint">
                  テンプレート例：「私は＿＿を大切にし、＿＿は手放す」「＿＿よりも＿＿を優先する」
                </div>
              </div>

              {/* Next Actions */}
              <div className="summary-section">
                <div className="summary-section-title">
                  🎯 Next Action（次の1週間）
                </div>
                {actions.map((action, i) => (
                  <div key={i} style={{ marginBottom: 8 }}>
                    <input
                      type="text"
                      className="textarea-input"
                      style={{ minHeight: "auto", padding: "10px 14px" }}
                      placeholder={`アクション ${i + 1}`}
                      value={action}
                      onChange={(e) => {
                        const next = [...actions];
                        next[i] = e.target.value;
                        setActions(next);
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Free Note */}
              <div className="summary-section">
                <div className="summary-section-title">📝 自由メモ</div>
                <textarea
                  className="textarea-input"
                  placeholder="今感じていること、気づいたこと..."
                  value={freeNote}
                  onChange={(e) => setFreeNote(e.target.value)}
                  style={{ minHeight: 80 }}
                />
              </div>
            </div>

            {/* Export Buttons */}
            <div className="export-row" style={{ marginTop: 20 }}>
              <button className="export-btn" onClick={handleExportImage}>
                🖼️ 画像保存
              </button>
              <button
                className="export-btn"
                onClick={() => {
                  handleSaveSession();
                  const s = getAllSessions().find(
                    (s) => s.date === getTodayString()
                  );
                  if (s) handleExportJSON(s);
                }}
              >
                📥 JSON保存
              </button>
            </div>

            <div className="btn-group" style={{ marginTop: 16 }}>
              <button
                className="btn btn-secondary"
                onClick={() => setView("phase2")}
              >
                ← Phase 2
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  handleSaveSession();
                  setView("home");
                }}
              >
                ✅ 保存してホームへ
              </button>
            </div>
          </div>
        )}

        {/* ===== HISTORY ===== */}
        {view === "history" && (
          <div className="section fade-in">
            <h2 className="section-title">📊 記録の履歴</h2>

            <div style={{ marginBottom: 20 }}>
              <label className="export-btn" style={{ cursor: "pointer" }}>
                📤 JSONインポート
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  style={{ display: "none" }}
                />
              </label>
            </div>

            {sessions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📭</div>
                <div className="empty-state-text">
                  まだ記録がありません。
                  <br />
                  新しいセルフチェックを始めましょう。
                </div>
              </div>
            ) : (
              <div className="history-list">
                {sessions.map((s) => (
                  <div key={s.date} className="history-item">
                    <div
                      style={{ flex: 1, cursor: "pointer" }}
                      onClick={() => handleViewDetail(s)}
                    >
                      <span className="history-date">{s.date}</span>
                    </div>
                    <span className="history-score" style={{ marginRight: 12 }}>
                      {getTotalScore(s.scores)} / 100
                    </span>
                    <div className="history-actions-row">
                      <button
                        className="export-btn"
                        style={{ padding: "4px 10px", fontSize: 12 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExportJSON(s);
                        }}
                      >
                        📥
                      </button>
                      <button
                        className="history-delete-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSession(s.date);
                        }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== DETAIL VIEW ===== */}
        {view === "detail" && detailSession && (
          <div className="section fade-in">
            <button
              className="btn btn-secondary"
              onClick={() => setView("history")}
              style={{ marginBottom: 16 }}
            >
              ← 履歴に戻る
            </button>

            <div className="summary-card">
              <div className="summary-header">
                <div className="summary-date">📅 {detailSession.date}</div>
                <div className="summary-score">
                  {getTotalScore(detailSession.scores)}
                </div>
                <div className="summary-score-label">/ 100</div>
              </div>

              <div className="summary-bars">
                {(Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[]).map(
                  (catKey) => {
                    const cat = CATEGORIES[catKey];
                    const pct = getCategoryScores(detailSession.scores)[catKey];
                    return (
                      <div key={catKey} className="summary-bar-item">
                        <span className="summary-bar-label">
                          {cat.emoji} {cat.label}
                        </span>
                        <div className="summary-bar-track">
                          <div
                            className="summary-bar-fill"
                            style={{
                              width: `${pct}%`,
                              background: getBarColor(pct),
                            }}
                          />
                        </div>
                        <span
                          className="summary-bar-value"
                          style={{ color: getBarColor(pct) }}
                        >
                          {pct}%
                        </span>
                      </div>
                    );
                  }
                )}
              </div>

              {detailSession.declaration && (
                <div className="summary-section">
                  <div className="summary-section-title">💬 宣言</div>
                  <div className="summary-declaration">
                    {detailSession.declaration}
                  </div>
                </div>
              )}

              {detailSession.actions.length > 0 && (
                <div className="summary-section">
                  <div className="summary-section-title">🎯 Next Action</div>
                  <ul className="summary-actions">
                    {detailSession.actions.map((a, i) => (
                      <li key={i}>
                        <span style={{ color: "var(--accent-green)" }}>▸</span>
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {detailSession.freeNote && (
                <div className="summary-section">
                  <div className="summary-section-title">📝 メモ</div>
                  <div
                    style={{
                      fontSize: 14,
                      color: "var(--text-secondary)",
                      lineHeight: 1.8,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {detailSession.freeNote}
                  </div>
                </div>
              )}

              {/* Screening Answers */}
              {Object.keys(detailSession.answers).some(
                (k) => detailSession.answers[k]
              ) && (
                <div className="summary-section">
                  <div className="summary-section-title">
                    💬 スクリーニング回答
                  </div>
                  {SCREENING_QUESTIONS.filter(
                    (q) => detailSession.answers[q.id]
                  ).map((q) => (
                    <div key={q.id} style={{ marginBottom: 12 }}>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--text-muted)",
                          marginBottom: 4,
                        }}
                      >
                        {q.question}
                      </div>
                      <div style={{ fontSize: 14, lineHeight: 1.7 }}>
                        {detailSession.answers[q.id]}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="export-row" style={{ marginTop: 20 }}>
              <button
                className="export-btn"
                onClick={() => handleExportJSON(detailSession)}
              >
                📥 JSON保存
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Toast */}
      <div className={`toast ${toast ? "show" : ""}`}>{toast}</div>
    </div>
  );
}
