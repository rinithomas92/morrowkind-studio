import { DatabaseSync } from "node:sqlite";

export function createLedger(filename) {
  const db = new DatabaseSync(filename);
  db.exec(
    `CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY, kind TEXT NOT NULL, payload TEXT NOT NULL, state TEXT NOT NULL, result TEXT, created TEXT NOT NULL)`,
  );
  // A lost submission response is ambiguous: never retry it automatically.
  db.exec("UPDATE jobs SET state = 'unknown' WHERE state = 'submitting'");
  const get = (id) => db.prepare("SELECT * FROM jobs WHERE id = ?").get(id);
  return {
    get,
    reserve(id, kind, payload, limit) {
      const old = get(id);
      if (old) {
        if (old.kind !== kind || old.payload !== JSON.stringify(payload))
          throw new Error("Request ID already belongs to another edit.");
        return { fresh: false, job: old };
      }
      const today = new Date().toISOString().slice(0, 10);
      const count = db
        .prepare(
          "SELECT COUNT(*) AS n FROM jobs WHERE kind = ? AND created LIKE ?",
        )
        .get(kind, `${today}%`).n;
      if (count >= limit)
        throw new Error(
          "Daily generation limit reached. Adjust the server limit only after reviewing provider usage.",
        );
      db.prepare(
        "INSERT INTO jobs VALUES (?, ?, ?, 'submitting', NULL, ?)",
      ).run(id, kind, JSON.stringify(payload), new Date().toISOString());
      return { fresh: true, job: get(id) };
    },
    update(id, state, result) {
      db.prepare("UPDATE jobs SET state = ?, result = ? WHERE id = ?").run(
        state,
        JSON.stringify(result),
        id,
      );
      return get(id);
    },
    list() {
      return db
        .prepare(
          "SELECT id, kind, state, result, created FROM jobs ORDER BY created DESC LIMIT 50",
        )
        .all();
    },
    close() {
      db.close();
    },
  };
}
