// Persistence of session records in browser storage (the storage object is injected).

const PREFIX = "neurosync:session:";

export function createStore(storage) {
  return {
    save(record) {
      storage.setItem(PREFIX + record.session.sessionId, JSON.stringify(record));
    },
    load(sessionId) {
      const raw = storage.getItem(PREFIX + sessionId);
      return raw ? JSON.parse(raw) : null;
    },
    remove(sessionId) {
      storage.removeItem(PREFIX + sessionId);
    },
    /** Summaries of all stored sessions, newest first. */
    list() {
      const out = [];
      for (let i = 0; i < storage.length; i += 1) {
        const key = storage.key(i);
        if (!key || !key.startsWith(PREFIX)) continue;
        try {
          const r = JSON.parse(storage.getItem(key));
          out.push({
            sessionId: r.session.sessionId,
            participantId: r.session.participantId,
            condition: r.session.condition,
            mode: r.session.mode,
            status: r.session.status,
            startedAt: r.session.startedAt,
            stageIndex: r.position?.stageIndex ?? 0,
            nEvents: r.events.length,
          });
        } catch {
          // Ignore entries that are not session records.
        }
      }
      return out.sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));
    },
  };
}

/** Session id: participant id plus local start date and time, e.g. P01_20250226T181251. */
export function makeSessionId(participantId, date) {
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `${participantId}_${stamp}`;
}
