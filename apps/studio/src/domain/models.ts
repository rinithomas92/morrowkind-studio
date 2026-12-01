import { z } from "zod";

export const languageSchema = z.enum(["English", "हिन्दी", "मराठी", "മലയാളം"]);
export const languages = languageSchema.options;
export const briefSchema = z.object({
  intent: z.enum(["story", "business", "document"]),
  audience: z.enum(["Family & friends", "Customers", "Students", "Everyone"]),
  targetSeconds: z.number().int().min(15).max(3600),
  budgetPaise: z.number().int().min(0).max(100_000_000).nullable(),
  fidelity: z.enum(["Faithful retelling", "Creative adaptation"]),
  productionMode: z.enum(["Generated cinema", "Mixed media"]),
  captions: z.boolean(),
});
export const sourceSchema = z.object({
  id: z.string(),
  name: z.string().max(255),
  kind: z.enum(["pdf", "text"]),
  pages: z
    .array(
      z.object({
        number: z.number().int().positive(),
        text: z.string().max(20_000),
        reviewed: z.boolean(),
      }),
    )
    .max(50),
});
export const personSchema = z.object({
  id: z.string(),
  name: z.string().max(120),
  relationship: z.string().max(200),
  wardrobe: z.string().max(500),
  pronunciation: z.string().max(500),
  permission: z.enum([
    "Not recorded",
    "Permission recorded",
    "Fictional character",
  ]),
  permissionNote: z.string().max(1000),
});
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
  chapter: z.number().int().min(1).max(60).optional(),
  source: z
    .object({
      documentId: z.string(),
      page: z.number().int().positive(),
      excerpt: z.string().max(4000),
    })
    .optional(),
  creativeAddition: z.boolean().optional(),
  additionApproved: z.boolean().optional(),
  revisionRequest: z.string().max(2000).optional(),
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
  scenes: z.array(sceneSchema).max(600),
  brief: briefSchema.optional(),
  sourceDocument: sourceSchema.optional(),
  people: z.array(personSchema).max(50).optional(),
  planApproval: z.object({ id: z.string(), approvedAt: z.string() }).optional(),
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
  presets: z
    .array(
      z.object({ id: z.string(), createdAt: z.string(), story: storySchema }),
    )
    .max(50)
    .default([]),
});
export type Brief = z.infer<typeof briefSchema>;
export type SourceDocument = z.infer<typeof sourceSchema>;
export type Person = z.infer<typeof personSchema>;
export type Preset = Library["presets"][number];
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
