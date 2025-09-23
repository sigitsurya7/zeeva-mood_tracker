// store/useJournalStore.ts
import { getDb } from "@/utils/db";
import { create } from "zustand";

type Journal = {
  id?: number;
  title: string;
  date: string; // YYYY-MM-DD
  mood: string;
  topic: string;
  content: string;
};

type JournalState = {
  journals: Journal[];
  loadJournals: () => Promise<void>;
  addJournal: (journal: Omit<Journal, "id">) => Promise<void>;
  deleteJournal: (id: number) => Promise<void>;
  getJournalById: (id: number) => Promise<Journal | null>;
};

export const useJournalStore = create<JournalState>((set, get) => ({
  journals: [],

  loadJournals: async () => {
    const db = getDb();
    const rows = await db.getAllAsync<Journal>("SELECT * FROM journaling ORDER BY date DESC");
    set({ journals: rows });
  },

  addJournal: async (journal) => {
    const db = getDb();
    await db.runAsync(
      `INSERT INTO journaling (title, date, mood, topic, content) VALUES (?, ?, ?, ?, ?)`,
      [journal.title, journal.date, journal.mood, journal.topic, journal.content]
    );
    await get().loadJournals();
  },

  deleteJournal: async (id) => {
    const db = getDb();
    await db.runAsync("DELETE FROM journaling WHERE id = ?", [id]);
    await get().loadJournals();
  },

  getJournalById: async (id) => {
    const db = getDb();
    const rows = await db.getAllAsync<Journal>("SELECT * FROM journaling WHERE id = ?", [id]);
    return rows.length > 0 ? rows[0] : null;
  },
}));
