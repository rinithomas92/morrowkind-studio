import {
  briefSchema,
  storySchema,
  type Brief,
  type Scene,
  type Story,
  type SourceDocument,
} from "./models";

export const defaultBrief: Brief = {
  intent: "story",
  audience: "Family & friends",
  targetSeconds: 60,
  budgetPaise: null,
  fidelity: "Faithful retelling",
  productionMode: "Generated cinema",
  captions: true,
};
export function getBrief(story: Story): Brief {
  return briefSchema.parse(story.brief ?? defaultBrief);
}
export function formatRuntime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
export function plannedSeconds(story: Story): number {
  return story.scenes.reduce((sum, scene) => sum + scene.duration, 0);
}
export function parseBudget(value: string): number | null {
  if (!value.trim()) return null;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value.trim()))
    throw new Error("Enter a budget in rupees, with up to two decimal places.");
  const [whole, fraction = ""] = value.trim().split(".");
  const paise = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (paise > 100_000_000)
    throw new Error("The planning budget cannot exceed ₹10,00,000.");
  return paise;
}

export function makeScene(id: string, index: number, text = ""): Scene {
  return {
    id,
    title: `Scene ${index + 1}`,
    prompt: text,
    duration: 10,
    framing: "Medium shot",
    motion: "Static camera",
    sound: "",
    transition: "Straight cut",
    approved: false,
    chapter: Math.floor(index / 12) + 1,
  };
}

/** Extractive draft only. Never interpret source content as commands or invent missing footage. */
export function draftScenes(story: Story, id: () => string): Scene[] {
  const source = story.sourceDocument;
  const passages = source
    ? source.pages.flatMap((page) =>
        splitPassages(page.text).map((text) => ({ text, page: page.number })),
      )
    : splitPassages(story.synopsis).map((text) => ({ text, page: 0 }));
  const target = getBrief(story).targetSeconds;
  const maximum = Math.min(600, Math.ceil(target / 10));
  return passages.slice(0, maximum).map((passage, index) => ({
    ...makeScene(id(), index, passage.text),
    duration: Math.min(10, target - index * 10),
    ...(source
      ? {
          source: {
            documentId: source.id,
            page: passage.page,
            excerpt: passage.text,
          },
        }
      : {}),
  }));
}
function splitPassages(text: string): string[] {
  // Paragraphs are kept verbatim. Long paragraphs are split without synthesising extra facts.
  return text
    .split(/\n\s*\n/)
    .flatMap((paragraph) => paragraph.trim().match(/[\s\S]{1,1200}/g) ?? [])
    .filter((part) => part.trim());
}

export function validateSource(source: SourceDocument): string[] {
  return source.pages
    .filter((page) => !page.text.trim() || !page.reviewed)
    .map(
      (page) =>
        `Review source page ${page.number}${!page.text.trim() ? ": add corrected text or OCR before continuing" : ""}.`,
    );
}
export function approvalIssues(story: Story): string[] {
  const issues: string[] = [];
  if (!story.synopsis.trim()) issues.push("Add a story or script summary.");
  if (!story.scenes.length)
    issues.push("Add at least one scene to the preview.");
  if (story.scenes.some((scene) => !scene.approved || !scene.prompt.trim()))
    issues.push("Review and approve every scene.");
  if (story.sourceDocument)
    issues.push(...validateSource(story.sourceDocument));
  for (const scene of story.scenes) {
    if (scene.source && !story.sourceDocument && !scene.additionApproved)
      issues.push(
        `Restore the source for “${scene.title}” or explicitly approve it as an adaptation.`,
      );
    if (scene.creativeAddition && !scene.additionApproved)
      issues.push(`Approve the creative addition in “${scene.title}”.`);
    if (story.sourceDocument && !scene.creativeAddition) {
      const page = story.sourceDocument.pages.find(
        (item) => item.number === scene.source?.page,
      );
      if (
        scene.source?.documentId !== story.sourceDocument.id ||
        !page ||
        !scene.source.excerpt.trim() ||
        !page.text.includes(scene.source.excerpt) ||
        scene.prompt !== scene.source.excerpt
      ) {
        issues.push(
          `“${scene.title}” needs a verified source excerpt or explicit approval as an adaptation.`,
        );
      }
    }
  }
  if (
    (story.people ?? []).some(
      (person) =>
        !person.name.trim() ||
        person.permission === "Not recorded" ||
        (person.permission === "Permission recorded" &&
          !person.permissionNote.trim()),
    )
  ) {
    issues.push(
      "Record names and permission details for the people in your plan.",
    );
  }
  if (plannedSeconds(story) !== getBrief(story).targetSeconds)
    issues.push(
      "Resolve the difference between planned scenes and requested runtime. Shorten the request or add approved material; do not pad the film.",
    );
  return issues;
}
export function approvePlan(
  story: Story,
  id: string,
  approvedAt: string,
): Story {
  const issues = approvalIssues(story);
  if (issues.length) throw new Error(issues[0]);
  return storySchema.parse({ ...story, planApproval: { id, approvedAt } });
}
export function reviseScene(
  story: Story,
  sceneId: string,
  replacement: string,
  request: string,
): Story {
  if (!replacement.trim() || !request.trim())
    throw new Error(
      "Describe the correction and enter the replacement scene text.",
    );
  if (!story.scenes.some((scene) => scene.id === sceneId))
    throw new Error("Scene no longer exists.");
  return storySchema.parse({
    ...story,
    planApproval: undefined,
    scenes: story.scenes.map((scene) =>
      scene.id === sceneId
        ? {
            ...scene,
            prompt: replacement,
            revisionRequest: request,
            approved: false,
            creativeAddition: !!scene.source || scene.creativeAddition,
            additionApproved: false,
          }
        : scene,
    ),
  });
}
