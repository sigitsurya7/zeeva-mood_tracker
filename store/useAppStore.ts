import { getDb } from "@/utils/db";
import { create } from "zustand";

type Journal = {
  id?: number;
  title: string;
  date: string;
  mood: string;
  topic: string;
  content: string;
};

type Profile = {
  name: string;
  gender: string;
  birthDate: string;
  pin?: string;
  isOnboarded?: boolean
};

type AppState = {
  profile: Profile | null;
  isOnboarded: boolean;
  journals: Journal[];
  loadProfile: () => Promise<void>;
  setProfile: (profile: Profile) => Promise<void>;
  setPin: (pin: string) => Promise<void>;
  setOnboarded: () => Promise<void>;

  setJournal: (journal: Journal) => Promise<void>;
  deleteJournalById: (id: number) => Promise<void>;
  showJournals: () => Promise<void>;
  showJournalById: (id: number) => Promise<Journal | null>;
};

export const useAppStore = create<AppState>((set) => ({
  profile: null,
  isOnboarded: false,
  journals: [],

  loadProfile: async () => {
    const db = getDb();
    const rows = await db.getAllAsync<any>("SELECT * FROM profile LIMIT 1");
    if (rows.length === 0) {
      await db.runAsync(
        "INSERT INTO profile (name, gender, birthDate, isOnboarded) VALUES (?, ?, ?, ?)",
        ["", "", "", 0]
      );
      set({ profile: null });
      return;
    }

    set({
      profile: {
        name: rows[0].name,
        gender: rows[0].gender,
        birthDate: rows[0].birthDate,
        pin: rows[0].pin,
      },
      isOnboarded: rows[0].isOnboarded === 1,
    });
  },

  setProfile: async (profile) => {
    const db = getDb();
    await db.runAsync("DELETE FROM profile");
    await db.runAsync(
      "INSERT INTO profile (name, gender, birthDate, isOnboarded) VALUES (?, ?, ?, ?)",
      [profile.name, profile.gender, profile.birthDate, (profile?.isOnboarded ?? false)]
    );
    set({ profile });
  },

  setPin: async (pin) => {
    const db = getDb();
    await db.runAsync(
      "UPDATE profile SET pin = ? WHERE id = (SELECT id FROM profile LIMIT 1)",
      [pin]
    );
    set((state) => ({
      profile: state.profile ? { ...state.profile, pin } : null,
    }));
  },

  setOnboarded: async () => {
    const db = getDb();
    await db.runAsync(
      "UPDATE profile SET isOnboarded = 1 WHERE id = (SELECT id FROM profile LIMIT 1)"
    );
    set({ isOnboarded: true });
  },

  // ======================
  // Journaling functions
  // ======================

  setJournal: async (journal) => {
    const db = getDb();
    await db.runAsync(
      "INSERT INTO journaling (title, date, mood, topic, content) VALUES (?, ?, ?, ?, ?)",
      [journal.title, journal.date, journal.mood, journal.topic, journal.content]
    );

    const rows = await db.getAllAsync<Journal>("SELECT * FROM journaling ORDER BY date DESC");
    set({ journals: rows });
  },

  deleteJournalById: async (id) => {
    const db = getDb();
    await db.runAsync("DELETE FROM journaling WHERE id = ?", [id]);

    const rows = await db.getAllAsync<Journal>("SELECT * FROM journaling ORDER BY date DESC");
    set({ journals: rows });
  },

  showJournals: async () => {
    const db = getDb();
    const rows = await db.getAllAsync<Journal>("SELECT * FROM journaling ORDER BY date DESC");
    set({ journals: rows });
  },

  showJournalById: async (id) => {
    const db = getDb();
    const rows = await db.getAllAsync<Journal>("SELECT * FROM journaling WHERE id = ?", [id]);
    return rows.length > 0 ? rows[0] : null;
  },
}));
