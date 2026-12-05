import http from "node:http";
import { Buffer } from "node:buffer";
import { timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  socialBriefSchema,
  beatSchema,
} from "../src/features/social/schema.ts";
import { createLedger } from "./ledger.mjs";
import { generateScript, submitVideo, pollVideo } from "./providers.mjs";

const token = process.env.STUDIO_API_TOKEN;
if (!token || token.length < 24)
  throw new Error(
    "Set STUDIO_API_TOKEN to a random token of at least 24 characters in .env.local.",
  );
mkdirSync(new URL("./data/", import.meta.url), { recursive: true });
let ledger;
const origins = new Set(
  (
    process.env.STUDIO_ALLOWED_ORIGINS ||
    "http://localhost:8081,http://127.0.0.1:8081"
  ).split(","),
);
const scriptReady = Boolean(
  process.env.OPENAI_API_KEY && process.env.OPENAI_SCRIPT_MODEL,
);
const videoReady = Boolean(process.env.XAI_API_KEY);
const limits = {
  script: Number(process.env.STUDIO_DAILY_SCRIPTS || 10),
  video: Number(process.env.STUDIO_DAILY_CLIPS || 6),
};
if (
  Object.values(limits).some(
    (n) => !Number.isSafeInteger(n) || n < 0 || n > 100,
  )
)
  throw new Error("Daily limits must be integers between 0 and 100.");
const requestSchema = z.object({
  id: z.string().uuid(),
  confirmed: z.literal(true),
});
function publicJob(row) {
  return {
    id: row.id,
    kind: row.kind,
    state: row.state,
    result: row.result ? JSON.parse(row.result) : null,
    created: row.created,
  };
}
async function body(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 32000) throw new Error("Request is too large.");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
const server = http.createServer(async (req, res) => {
  const reply = (status, data) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  };
  const origin = req.headers.origin;
  if (origin && !origins.has(origin))
    return reply(403, { error: "Origin is not allowed." });
  if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }
  const received = Buffer.from(req.headers.authorization || "");
  const expected = Buffer.from(`Bearer ${token}`);
  if (
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  )
    return reply(401, { error: "Enter the local server access token." });
  try {
    if (req.method === "GET" && req.url === "/status")
      return reply(200, { scriptReady, videoReady, limits });
    if (req.method === "GET" && req.url === "/jobs")
      return reply(200, ledger.list().map(publicJob));
    if (req.method === "POST" && ["/scripts", "/videos"].includes(req.url)) {
      const kind = req.url === "/scripts" ? "script" : "video";
      if (!(kind === "script" ? scriptReady : videoReady))
        return reply(503, {
          error:
            "Provider credentials or model are not configured on the server.",
        });
      const schema = requestSchema.extend({
        input: kind === "script" ? socialBriefSchema : beatSchema,
      });
      const { id, input } = schema.parse(await body(req));
      const reservation = ledger.reserve(id, kind, input, limits[kind]);
      if (!reservation.fresh) return reply(200, publicJob(reservation.job));
      // Persist before the external call; no automatic retry on an ambiguous response.
      try {
        const result =
          kind === "script"
            ? await generateScript(input)
            : await submitVideo(input);
        return reply(
          200,
          publicJob(
            ledger.update(id, kind === "script" ? "done" : "pending", result),
          ),
        );
      } catch {
        return reply(
          200,
          publicJob(
            ledger.update(id, "unknown", {
              message:
                "Submission could not be confirmed. Check provider usage before starting a new generation. This request will not be retried.",
            }),
          ),
        );
      }
    }
    const match = /^\/jobs\/([\w-]+)$/.exec(req.url || "");
    if (req.method === "GET" && match) {
      const job = ledger.get(match[1]);
      if (!job) return reply(404, { error: "Job not found." });
      if (job.kind === "video" && job.state === "pending") {
        const previous = JSON.parse(job.result);
        const result = await pollVideo(previous.requestId);
        const current = ledger.get(job.id);
        if (current.state !== "pending") return reply(200, publicJob(current));
        return reply(
          200,
          publicJob(
            ledger.update(job.id, result.status, { ...previous, ...result }),
          ),
        );
      }
      return reply(200, publicJob(job));
    }
    return reply(404, { error: "Route not found." });
  } catch (error) {
    return reply(400, {
      error:
        error instanceof z.ZodError
          ? "Invalid request. Check required fields and lengths."
          : error.message || "Request failed.",
    });
  }
});
server.requestTimeout = 150000;
server.listen(8787, "127.0.0.1", () => {
  // Recover only after acquiring the listening port; a second process must not
  // change the state of submissions still owned by the running server.
  ledger = createLedger(
    fileURLToPath(new URL("./data/jobs.sqlite", import.meta.url)),
  );
  console.log("Morrowkind local API: http://127.0.0.1:8787");
});
