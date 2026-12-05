import test from "node:test";
import assert from "node:assert/strict";
import { submitVideo, pollVideo } from "./providers.mjs";

test("Grok adapter submits a bounded vertical shot and polls without resubmitting", async () => {
  const previous = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return Response.json(
      calls.length === 1
        ? { request_id: "mock-id" }
        : {
            status: "done",
            video: {
              url: "https://vidgen.x.ai/test.mp4",
              respect_moderation: true,
            },
          },
    );
  };
  try {
    const job = await submitVideo({
      visual: "Sunlit window",
      narration: "Notice the light.",
      seconds: 5,
    });
    assert.equal(job.requestId, "mock-id");
    const body = JSON.parse(calls[0].options.body);
    assert.equal(body.aspect_ratio, "9:16");
    assert.equal(body.duration, 5);
    assert.equal(body.resolution, "720p");
    assert.equal((await pollVideo(job.requestId)).status, "done");
    assert.equal(calls[1].url, "https://api.x.ai/v1/videos/mock-id");
    assert.equal(calls[1].options.method, undefined);
  } finally {
    globalThis.fetch = previous;
  }
});

test("provider failures and unsafe outputs are not presented as completed video", async () => {
  const previous = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response("unavailable", { status: 503 });
    await assert.rejects(
      submitVideo({ visual: "window", narration: "", seconds: 5 }),
      /503/,
    );
    globalThis.fetch = async () =>
      Response.json({
        status: "done",
        video: { url: "http://unsafe.example/video" },
      });
    await assert.rejects(pollVideo("id"), /Invalid provider/);
    globalThis.fetch = async () =>
      Response.json({
        status: "done",
        video: {
          url: "https://vidgen.x.ai/test.mp4",
          respect_moderation: false,
        },
      });
    assert.equal((await pollVideo("id")).status, "failed");
  } finally {
    globalThis.fetch = previous;
  }
});
