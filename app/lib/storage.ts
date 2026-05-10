// ===== localStorage Storage Layer =====

export interface SessionData {
  date: string; // ISO date string YYYY-MM-DD
  scores: Record<string, number>; // checkItem id -> 1-5
  answers: Record<string, string>; // screening question id -> text
  declaration: string;
  actions: string[];
  freeNote: string;
  timestamp: number;
}

const STORAGE_KEY = "substack_scouter_sessions";
const DRAFT_KEY = "substack_scouter_draft";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getAllSessions(): SessionData[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getSession(date: string): SessionData | undefined {
  return getAllSessions().find((s) => s.date === date);
}

export function saveSession(session: SessionData): void {
  if (!isBrowser()) return;
  const sessions = getAllSessions();
  const idx = sessions.findIndex((s) => s.date === session.date);
  if (idx >= 0) {
    sessions[idx] = session;
  } else {
    sessions.push(session);
  }
  sessions.sort((a, b) => b.timestamp - a.timestamp);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

export function deleteSession(date: string): void {
  if (!isBrowser()) return;
  const sessions = getAllSessions().filter((s) => s.date !== date);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

// Draft (auto-save in-progress work)
export function saveDraft(data: Partial<SessionData>): void {
  if (!isBrowser()) return;
  localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
}

export function loadDraft(): Partial<SessionData> | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(DRAFT_KEY);
}

// JSON Export/Import
export function exportSessionAsJSON(session: SessionData): void {
  const blob = new Blob([JSON.stringify(session, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `scouter_${session.date}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportAllSessionsAsJSON(): void {
  const sessions = getAllSessions();
  const blob = new Blob([JSON.stringify(sessions, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `scouter_all_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importSessionsFromJSON(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        const sessions: SessionData[] = Array.isArray(data) ? data : [data];
        let count = 0;
        for (const s of sessions) {
          if (s.date && s.scores) {
            saveSession(s);
            count++;
          }
        }
        resolve(count);
      } catch {
        reject(new Error("JSONの解析に失敗しました"));
      }
    };
    reader.onerror = () => reject(new Error("ファイル読み込みに失敗しました"));
    reader.readAsText(file);
  });
}

export function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
