import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createLedger } from "./ledger.mjs";

test("reservations are idempotent, bounded, and never blindly retried after restart", () => {
  const dir = mkdtempSync(join(tmpdir(), "morrowkind-ledger-"));
  const file = join(dir, "jobs.sqlite");
  let ledger = createLedger(file);
  try {
    assert.equal(ledger.reserve("one", "video", { seconds: 5 }, 1).fresh, true);
    assert.equal(
      ledger.reserve("one", "video", { seconds: 5 }, 1).fresh,
      false,
    );
    assert.throws(
      () => ledger.reserve("one", "video", { seconds: 6 }, 1),
      /another edit/,
    );
    assert.throws(() => ledger.reserve("two", "video", {}, 1), /limit reached/);
    ledger.close();
    ledger = createLedger(file);
    assert.equal(ledger.get("one").state, "unknown");
    assert.equal(
      ledger.reserve("one", "video", { seconds: 5 }, 1).fresh,
      false,
    );
    ledger.update("one", "pending", { requestId: "provider-id" });
    ledger.close();
    ledger = createLedger(file);
    assert.equal(ledger.get("one").state, "pending");
    assert.equal(JSON.parse(ledger.get("one").result).requestId, "provider-id");
  } finally {
    ledger.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
