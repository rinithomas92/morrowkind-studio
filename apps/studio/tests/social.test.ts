import { describe, expect, it } from "vitest";
import {
  initialBrief,
  starterScript,
  scriptSchema,
} from "../src/features/social/schema";
import { reviewScript, subtitles } from "../src/features/social/review";
import { videoUrl } from "../src/features/social/api";

describe("social editorial checks", () => {
  it("keeps the starter valid and timings aligned", () => {
    expect(scriptSchema.safeParse(starterScript).success).toBe(true);
    expect(reviewScript(starterScript, initialBrief).duration).toBe(30);
    expect(subtitles(starterScript)).toContain("00:00:20,000 --> 00:00:30,000");
  });
  it("flags rushed personal treatment claims without supplied facts", () => {
    const script = structuredClone(starterScript);
    script.beats[0]!.narration =
      "My routine can cure anxiety and guarantee results for absolutely everyone who tries it today.";
    const result = reviewScript(script, initialBrief);
    expect(result.notes.join(" ")).toContain("dense narration");
    expect(result.notes.join(" ")).toContain("wellness claims");
    expect(result.notes.join(" ")).toContain("true experience");
  });
  it("rejects oversized shots and unsafe output links", () => {
    const script = structuredClone(starterScript);
    script.beats[0]!.seconds = 16;
    expect(scriptSchema.safeParse(script).success).toBe(false);
    expect(
      videoUrl({
        id: "1",
        kind: "video",
        state: "done",
        created: "",
        result: { url: "javascript:alert(1)" },
      }),
    ).toBeNull();
  });
});
