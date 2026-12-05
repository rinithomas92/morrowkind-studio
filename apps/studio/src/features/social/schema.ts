import { z } from "zod";

export const socialBriefSchema = z.object({
  topic: z.string().trim().min(3).max(1000),
  audience: z.string().trim().min(3).max(500),
  platform: z.enum(["Instagram Reels", "YouTube Shorts", "TikTok"]),
  seconds: z.union([z.literal(15), z.literal(30), z.literal(60)]),
  language: z.string().trim().min(2).max(60),
  facts: z.string().max(6000),
  goal: z.enum(["Saves", "Conversation", "Personal connection"]),
});
export const beatSchema = z.object({
  label: z.string().min(1).max(80),
  seconds: z.number().int().min(1).max(15),
  narration: z.string().max(1000),
  overlay: z.string().max(160),
  visual: z.string().min(3).max(2000),
});
export const scriptSchema = z.object({
  title: z.string().min(1).max(120),
  hooks: z.array(z.string().min(1).max(200)).min(2).max(3),
  beats: z.array(beatSchema).min(2).max(12),
  caption: z.string().max(2200),
  claimNotes: z.array(z.string().max(600)).max(10),
  experiment: z.string().max(600),
});
export const draftSchema = z.object({
  brief: socialBriefSchema,
  script: scriptSchema,
  origin: z.enum(["Manual starter", "OpenAI script"]),
});
export type SocialBrief = z.infer<typeof socialBriefSchema>;
export type SocialScript = z.infer<typeof scriptSchema>;
export type SocialDraft = z.infer<typeof draftSchema>;
export const initialBrief: SocialBrief = {
  topic: "A small pause in a busy day",
  audience: "Adults seeking gentle, realistic wellness habits",
  platform: "Instagram Reels",
  seconds: 30,
  language: "English",
  facts: "",
  goal: "Personal connection",
};

// Deliberately third-person: a starter must never fabricate a user's experience.
export const starterScript: SocialScript = {
  title: "A little room to pause",
  hooks: [
    "What would one quiet minute look like today?",
    "A small pause doesn't need a perfect routine.",
  ],
  beats: [
    {
      label: "Hook",
      seconds: 3,
      narration: "What would one quiet minute look like today?",
      overlay: "One quiet minute?",
      visual:
        "Vertical close-up of a cup beside a sunlit window. Gentle camera push. No logos.",
    },
    {
      label: "Connection",
      seconds: 7,
      narration:
        "Between messages and to-do lists, a pause can be easy to forget.",
      overlay: "Between all the doing",
      visual:
        "A notebook and phone turned face down on a wooden desk. Warm natural light, slow overhead movement.",
    },
    {
      label: "Useful takeaway",
      seconds: 10,
      narration:
        "If it feels comfortable, look away from your screen. Notice the light, a sound, or the surface beneath your hand.",
      overlay: "Notice one small detail",
      visual:
        "Close-up of daylight shifting across a wooden desk. Cut to leaves moving gently outside. Calm natural tones.",
    },
    {
      label: "Payoff & invitation",
      seconds: 10,
      narration:
        "No perfect ritual needed. Just a moment you choose for yourself. What helps you make room for a pause?",
      overlay: "What helps you pause?",
      visual:
        "Return to the opening cup by the window, matching the first frame for a gentle visual loop.",
    },
  ],
  caption:
    "A gentle invitation to notice a small moment today. What helps you pause? #EverydayWellness #SmallMoments",
  claimNotes: [
    "Manual example, not a personal testimonial. Add only experiences you can truthfully share.",
  ],
  experiment:
    "Try the two opening hooks with the same remaining edit. Compare early retention and meaningful comments; do not infer causation from one post.",
};
