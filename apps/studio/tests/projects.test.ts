import { describe, expect, it } from "vitest";
import {
  checkpoint,
  createProject,
  moveScene,
  restoreVersion,
  updateDefaults,
  updateScene,
} from "../src/domain/projects";
import { projectSchema, storySchema } from "../src/domain/models";
import { templates } from "../src/features/templates/catalogue";

const now = "2026-11-20T00:00:00.000Z";
const fixture = () => createProject("project-1", now, templates[0]);

describe("story ownership and approvals", () => {
  it("creates an independent personal copy with source provenance", () => {
    const project = fixture();
    project.story.scenes[0]!.prompt = "Personal memory";
    expect(templates[0]!.story.scenes[0]!.prompt).not.toBe("Personal memory");
    expect(project.origin).toEqual({
      templateId: templates[0]!.id,
      version: 1,
    });
  });
  it("preserves unaffected approved scenes when another scene changes", () => {
    const { story } = fixture();
    story.scenes[0]!.approved = true;
    const updated = updateScene(story, story.scenes[1]!.id, {
      prompt: "New action",
    });
    expect(updated.scenes[0]).toEqual(story.scenes[0]);
    expect(updated.scenes[1]!.prompt).toBe("New action");
    expect(story.scenes[1]!.prompt).not.toBe("New action");
  });
  it("rejects edits to a locked scene and shared settings", () => {
    const { story } = fixture();
    story.scenes[0]!.approved = true;
    expect(() =>
      updateScene(story, story.scenes[0]!.id, { duration: 10 }),
    ).toThrow("Unlock");
    expect(() => updateDefaults(story, { style: "Illustration" })).toThrow(
      "Unlock",
    );
    expect(updateDefaults(story, { title: "A better title" }).scenes).toEqual(
      story.scenes,
    );
  });
  it("reorders without discarding content and ignores boundary moves", () => {
    const { story } = fixture();
    const id = story.scenes[0]!.id;
    expect(moveScene(story, id, -1)).toBe(story);
    const moved = moveScene(story, id, 1);
    expect(moved.scenes[1]!.id).toBe(id);
    expect(moved.scenes).toHaveLength(story.scenes.length);
    expect(story.scenes[0]!.id).toBe(id);
  });
  it("validates all sample storyboards and refuses invalid durations", () => {
    for (const template of templates)
      expect(storySchema.safeParse(template.story).success).toBe(true);
    const { story } = fixture();
    expect(() =>
      updateScene(story, story.scenes[0]!.id, { duration: 0 }),
    ).toThrow();
    expect(() => updateScene(story, "missing", { duration: 6 })).toThrow(
      "no longer exists",
    );
  });
});

describe("version recovery", () => {
  it("restores an independent snapshot and backs up the current draft", () => {
    const saved = checkpoint(fixture(), "v1", now);
    saved.story.scenes[0]!.prompt = "Changed scene";
    const restored = restoreVersion(saved, "v1", "backup", now);
    expect(restored.story.scenes[0]!.prompt).toBe(
      templates[0]!.story.scenes[0]!.prompt,
    );
    expect(restored.versions[0]!.story.scenes[0]!.prompt).toBe("Changed scene");
    restored.story.title = "Another title";
    expect(restored.versions[1]!.story.title).toBe(templates[0]!.story.title);
  });
  it("caps snapshots and round-trips persisted projects", () => {
    let project = fixture();
    for (let i = 0; i < 25; i++) project = checkpoint(project, `v${i}`, now);
    expect(project.versions).toHaveLength(20);
    expect(projectSchema.parse(JSON.parse(JSON.stringify(project)))).toEqual(
      project,
    );
    expect(() => restoreVersion(project, "missing", "backup", now)).toThrow();
  });
});
