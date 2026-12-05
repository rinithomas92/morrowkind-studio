import type { SocialBrief, SocialScript } from "./schema";

export function reviewScript(script: SocialScript, brief: SocialBrief) {
  const duration = script.beats.reduce((sum, beat) => sum + beat.seconds, 0);
  const words = script.beats.reduce(
    (sum, beat) =>
      sum + beat.narration.trim().split(/\s+/).filter(Boolean).length,
    0,
  );
  const wpm = Math.round((words * 60) / duration);
  const notes: string[] = [];
  if (duration !== brief.seconds)
    notes.push(`Timeline is ${duration}s; your target is ${brief.seconds}s.`);
  if ((script.beats[0]?.seconds ?? 0) > 3)
    notes.push(
      "Try testing a shorter opening beat (about 3 seconds). This is an editing hypothesis, not a universal attention-span rule.",
    );
  if (wpm > 165)
    notes.push(
      "Narration may feel rushed. Read aloud, shorten it, or add time.",
    );
  if (
    script.beats.some(
      (beat) =>
        (beat.narration.trim().split(/\s+/).filter(Boolean).length * 60) /
          beat.seconds >
        185,
    )
  )
    notes.push("At least one beat has dense narration for its allotted time.");
  if (script.beats.some((beat) => beat.overlay.length > 65))
    notes.push("Shorten long overlays so viewers can read them comfortably.");
  const text =
    script.beats.map((beat) => `${beat.narration} ${beat.overlay}`).join(" ") +
    script.caption;
  if (
    /\b(cure|detox|heal|treat|guarantee|reverse|trauma|anxiety|depression)\b/i.test(
      text,
    )
  )
    notes.push(
      "Review wellness claims and cite reliable evidence. Personal experience does not establish a treatment benefit.",
    );
  if (/\b(I|my|I've|I'm)\b/i.test(text) && !brief.facts.trim())
    notes.push(
      "First-person wording needs your true experience. Add facts or rewrite it as an invitation.",
    );
  return { duration, words, wpm, notes };
}

export function subtitles(script: SocialScript) {
  let elapsed = 0;
  const stamp = (seconds: number) =>
    `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")},000`;
  return script.beats
    .map((beat, i) => {
      const start = elapsed;
      elapsed += beat.seconds;
      return `${i + 1}\n${stamp(start)} --> ${stamp(elapsed)}\n${beat.narration}\n`;
    })
    .join("\n");
}
