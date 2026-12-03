import type { StudyEntry } from "./types";

/**
 * Kayıt deposu arayüzü. Şimdilik tarayıcıda (localStorage) tutuluyor.
 * Supabase'e geçerken yalnızca bu dosyadaki uygulama değişecek; sayfalar aynı kalacak.
 */
export interface StudyStore {
  list(): Promise<StudyEntry[]>;
  add(entry: Omit<StudyEntry, "id">): Promise<StudyEntry>;
  remove(id: string): Promise<void>;
}

const KEY = "kariyer-asistani:study-entries";

function read(): StudyEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StudyEntry[]) : [];
  } catch {
    return [];
  }
}

function write(entries: StudyEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {
    // depolama kapalıysa sessizce geç
  }
}

export const localStudyStore: StudyStore = {
  async list() {
    return read().sort((a, b) => b.date.localeCompare(a.date));
  },
  async add(entry) {
    const created: StudyEntry = { ...entry, id: crypto.randomUUID() };
    write([...read(), created]);
    return created;
  },
  async remove(id) {
    write(read().filter((e) => e.id !== id));
  },
};
