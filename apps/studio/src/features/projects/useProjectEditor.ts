import { useState } from "react";
import type { Project, Story } from "../../domain/models";
import { storySchema } from "../../domain/models";
import { useStudio } from "../../state/StudioProvider";
import { checkpoint } from "../../domain/projects";
import { randomUUID } from "expo-crypto";

export function useProjectEditor(project: Project) {
  const { putProject } = useStudio();
  const [past, setPast] = useState<Story[]>([]);
  const [future, setFuture] = useState<Story[]>([]);
  const [error, setError] = useState<string | null>(null);
  const replace = (story: Story) =>
    putProject({ ...project, story, updatedAt: new Date().toISOString() });
  const change = (
    operation: (story: Story) => Story,
    preserveVersion = false,
  ) => {
    try {
      const story = storySchema.parse(operation(project.story));
      // A changed plan is never authorised by an approval of an earlier scope.
      story.planApproval = undefined;
      setPast((items) => [...items.slice(-49), project.story]);
      setFuture([]);
      setError(null);
      if (preserveVersion) {
        const now = new Date().toISOString();
        putProject({ ...checkpoint(project, randomUUID(), now), story });
      } else replace(story);
    } catch (cause) {
      setError(
        cause instanceof Error && !("issues" in cause)
          ? cause.message
          : "Check your entry. Names must not be empty and scene durations must be between 1 and 30 seconds.",
      );
    }
  };
  const undo = () => {
    const previous = past.at(-1);
    if (!previous) return;
    setPast((items) => items.slice(0, -1));
    setFuture((items) => [...items, project.story]);
    setError(null);
    replace(previous);
  };
  const redo = () => {
    const next = future.at(-1);
    if (!next) return;
    setFuture((items) => items.slice(0, -1));
    setPast((items) => [...items, project.story]);
    setError(null);
    replace(next);
  };
  return {
    change,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    error,
    resetHistory: () => {
      setPast([]);
      setFuture([]);
      setError(null);
    },
  };
}
