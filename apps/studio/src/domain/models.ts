import { z } from "zod";

export const languageSchema = z.enum(["English", "हिन्दी", "मराठी"]);
export const sceneSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(120),
  prompt: z.string().max(4000),
  duration: z.number().int().min(1).max(30),
  framing: z.string().max(300),
  motion: z.string().max(300),
  sound: z.string().max(1000),
  transition: z.string().max(300),
  approved: z.boolean(),
});
export const storySchema = z.object({
  title: z.string().min(1).max(120),
  synopsis: z.string().max(8000),
  language: languageSchema,
  style: z.enum(["Cinematic", "Illustration", "Documentary"]),
  aspectRatio: z.enum(["16:9", "9:16", "1:1"]),
  characters: z.string().max(2000),
  location: z.string().max(1000),
  continuity: z.string().max(3000),
  scenes: z.array(sceneSchema).max(30),
});
export const versionSchema = z.object({
  id: z.string(),
  savedAt: z.string(),
  story: storySchema,
});
export const projectSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  origin: z.object({ templateId: z.string(), version: z.number() }).nullable(),
  story: storySchema,
  versions: z.array(versionSchema).max(20),
});
export const librarySchema = z.object({
  schemaVersion: z.literal(1),
  projects: z.array(projectSchema),
  favourites: z.array(z.string()),
});
export type Language = z.infer<typeof languageSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type Story = z.infer<typeof storySchema>;
export type Project = z.infer<typeof projectSchema>;
export type Library = z.infer<typeof librarySchema>;
export type Template = {
  id: string;
  version: number;
  category: string;
  tags: string[];
  accent: string;
  symbol: string;
  story: Story;
  reviewStatus: "sample";
  preview: "storyboard-only";
};
