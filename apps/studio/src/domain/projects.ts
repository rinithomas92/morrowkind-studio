import type { Project, Scene, Story, Template } from "./models";
import { storySchema } from "./models";

// IDs are supplied by the application layer, keeping business logic deterministic.
export function createProject(
  id: string,
  now: string,
  template?: Template,
): Project {
  const story: Story = template
    ? storySchema.parse(template.story)
    : {
        title: "Untitled story",
        synopsis: "",
        language: "English",
        style: "Cinematic",
        aspectRatio: "16:9",
        characters: "",
        location: "",
        continuity: "",
        scenes: [],
      };
  return {
    id,
    createdAt: now,
    updatedAt: now,
    origin: template
      ? {
          templateId: template.id,
          version: template.version,
        }
      : null,
    story,
    versions: [],
  };
}

export function updateScene(
  story: Story,
  id: string,
  patch: Partial<Omit<Scene, "id" | "approved">>,
): Story {
  const target = story.scenes.find((scene) => scene.id === id);
  if (!target) throw new Error("This scene no longer exists.");
  if (target.approved)
    throw new Error(
      "Unlock this scene before editing. Its approval will be cleared.",
    );
  return storySchema.parse({
    ...story,
    scenes: story.scenes.map((scene) =>
      scene.id === id ? { ...scene, ...patch } : scene,
    ),
  });
}

export function moveScene(story: Story, id: string, direction: -1 | 1): Story {
  const index = story.scenes.findIndex((scene) => scene.id === id);
  const next = index + direction;
  if (index < 0 || next < 0 || next >= story.scenes.length) return story;
  const scenes = [...story.scenes];
  [scenes[index], scenes[next]] = [scenes[next]!, scenes[index]!];
  return { ...story, scenes };
}

export function checkpoint(project: Project, id: string, now: string): Project {
  return {
    ...project,
    updatedAt: now,
    versions: [
      { id, savedAt: now, story: storySchema.parse(project.story) },
      ...project.versions,
    ].slice(0, 20),
  };
}

export function restoreVersion(
  project: Project,
  versionId: string,
  backupId: string,
  now: string,
): Project {
  const version = project.versions.find((item) => item.id === versionId);
  if (!version) throw new Error("The selected version is no longer available.");
  return {
    ...checkpoint(project, backupId, now),
    story: storySchema.parse(version.story),
  };
}

export function updateDefaults(
  story: Story,
  patch: Partial<Omit<Story, "scenes">>,
): Story {
  const affectsScenes = [
    "characters",
    "location",
    "continuity",
    "style",
    "language",
    "aspectRatio",
  ].some(
    (key) =>
      key in patch &&
      patch[key as keyof typeof patch] !== story[key as keyof Story],
  );
  if (affectsScenes && story.scenes.some((scene) => scene.approved)) {
    throw new Error("Unlock approved scenes before changing shared settings.");
  }
  return storySchema.parse({ ...story, ...patch });
}
