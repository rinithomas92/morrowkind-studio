import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Library, Project, Preset } from "../domain/models";
import {
  emptyLibrary,
  localLibraryRepository,
  type LibraryRepository,
} from "../storage/libraryRepository";

type StudioContext = {
  library: Library;
  ready: boolean;
  error: string | null;
  saveState: "loading" | "saving" | "saved" | "error";
  putProject(project: Project): void;
  deleteProject(id: string): void;
  toggleFavourite(id: string): void;
  savePreset(preset: Preset): void;
  deletePreset(id: string): void;
  retry(): void;
};
const Context = createContext<StudioContext | null>(null);

export function StudioProvider({
  children,
  repository = localLibraryRepository,
}: {
  children: ReactNode;
  repository?: LibraryRepository;
}) {
  const [library, setLibrary] = useState<Library>(emptyLibrary);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] =
    useState<StudioContext["saveState"]>("loading");
  const [retryCount, setRetryCount] = useState(0);
  const queue = useRef(Promise.resolve());
  const revision = useRef(0);
  const dirty = useRef(false);

  useEffect(() => {
    if (ready) return;
    let active = true;
    repository
      .load()
      .then((data) => {
        if (active) {
          setLibrary(data);
          setReady(true);
          setError(null);
          setSaveState("saved");
        }
      })
      .catch(() => {
        if (active) {
          setError(
            "Unable to open local drafts. Existing data has not been overwritten. Retry to continue.",
          );
          setSaveState("error");
        }
      });
    return () => {
      active = false;
    };
  }, [ready, repository, retryCount]);

  useEffect(() => {
    if (!ready || !dirty.current) return;
    const current = ++revision.current;
    setSaveState("saving");
    // Serial writes prevent older snapshots from overwriting newer edits.
    queue.current = queue.current
      .catch(() => undefined)
      .then(() => repository.save(library))
      .then(() => {
        if (current === revision.current) {
          setSaveState("saved");
          setError(null);
        }
      })
      .catch(() => {
        if (current === revision.current) {
          setSaveState("error");
          setError(
            "Changes are in memory but could not be saved on this device. Retry before closing.",
          );
        }
      });
  }, [library, ready, repository, retryCount]);

  const mutate = useCallback(
    (operation: (value: Library) => Library) => {
      if (!ready) return;
      dirty.current = true;
      setLibrary(operation);
    },
    [ready],
  );
  const putProject = useCallback(
    (project: Project) =>
      mutate((value) => ({
        ...value,
        projects: [
          project,
          ...value.projects.filter((item) => item.id !== project.id),
        ],
      })),
    [mutate],
  );
  const deleteProject = useCallback(
    (id: string) =>
      mutate((value) => ({
        ...value,
        projects: value.projects.filter((item) => item.id !== id),
      })),
    [mutate],
  );
  const toggleFavourite = useCallback(
    (id: string) =>
      mutate((value) => ({
        ...value,
        favourites: value.favourites.includes(id)
          ? value.favourites.filter((item) => item !== id)
          : [...value.favourites, id],
      })),
    [mutate],
  );
  return (
    <Context.Provider
      value={{
        library,
        ready,
        error,
        saveState,
        putProject,
        deleteProject,
        toggleFavourite,
        savePreset: (preset) =>
          mutate((value) => ({
            ...value,
            presets: [
              preset,
              ...value.presets.filter((item) => item.id !== preset.id),
            ].slice(0, 50),
          })),
        deletePreset: (id) =>
          mutate((value) => ({
            ...value,
            presets: value.presets.filter((item) => item.id !== id),
          })),
        retry: () => setRetryCount((value) => value + 1),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useStudio() {
  const value = useContext(Context);
  if (!value) throw new Error("useStudio must be used inside StudioProvider");
  return value;
}
