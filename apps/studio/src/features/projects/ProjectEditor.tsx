import { useState } from "react";
import { Text, View } from "react-native";
import { randomUUID } from "expo-crypto";
import type { Project } from "../../domain/models";
import {
  checkpoint,
  moveScene,
  restoreVersion,
  updateDefaults,
  updateScene,
} from "../../domain/projects";
import { useStudio } from "../../state/StudioProvider";
import { SceneEditor } from "../storyboard/SceneEditor";
import { useProjectEditor } from "./useProjectEditor";
import { Button, Choice, Field, Notice } from "../../ui/components";
import { layout } from "../../ui/theme";

export function ProjectEditor({ project }: { project: Project }) {
  const { putProject } = useStudio();
  const editor = useProjectEditor(project);
  const [tab, setTab] = useState("Your story");
  const [restoreId, setRestoreId] = useState<string | null>(null);
  const story = project.story;
  const locked = story.scenes.some((scene) => scene.approved);
  return (
    <>
      <Text style={layout.eyebrow}>THE STORY STUDIO / LOCAL DRAFT</Text>
      <Text style={layout.title}>{story.title}</Text>
      <Text style={layout.muted}>
        {story.scenes.length} scenes ·{" "}
        {story.scenes.reduce((sum, scene) => sum + scene.duration, 0)} seconds
        planned · {story.scenes.filter((scene) => scene.approved).length}{" "}
        approved storyboards
      </Text>
      <View style={layout.row}>
        <Button secondary disabled={!editor.canUndo} onPress={editor.undo}>
          Undo
        </Button>
        <Button secondary disabled={!editor.canRedo} onPress={editor.redo}>
          Redo
        </Button>
        <Button
          onPress={() =>
            putProject(
              checkpoint(project, randomUUID(), new Date().toISOString()),
            )
          }
        >
          Save a version
        </Button>
      </View>
      <Choice
        label="Workspace"
        values={["Your story", "Storyboard", "Versions", "Production"]}
        value={tab}
        onChange={setTab}
      />
      {editor.error ? (
        <Text accessibilityRole="alert" style={layout.text}>
          {editor.error}
        </Text>
      ) : null}
      {tab === "Your story" ? (
        <View style={layout.card}>
          <Field
            label="Story name"
            value={story.title}
            maxLength={120}
            onChangeText={(title) =>
              editor.change((value) => updateDefaults(value, { title }))
            }
          />
          <Field
            label="Your scenario"
            multiline
            value={story.synopsis}
            maxLength={8000}
            onChangeText={(synopsis) =>
              editor.change((value) => updateDefaults(value, { synopsis }))
            }
          />
          {locked ? (
            <Notice>
              Shared settings are locked while any scene is approved. Unlock
              those scenes in the storyboard before changing language, style,
              format or continuity.
            </Notice>
          ) : (
            <>
              <Choice
                label="Story language"
                values={["English", "हिन्दी", "मराठी"] as const}
                value={story.language}
                onChange={(language) =>
                  editor.change((value) => updateDefaults(value, { language }))
                }
              />
              <Choice
                label="Visual style"
                values={["Cinematic", "Illustration", "Documentary"] as const}
                value={story.style}
                onChange={(style) =>
                  editor.change((value) => updateDefaults(value, { style }))
                }
              />
              <Choice
                label="Planned aspect ratio"
                values={["16:9", "9:16", "1:1"] as const}
                value={story.aspectRatio}
                onChange={(aspectRatio) =>
                  editor.change((value) =>
                    updateDefaults(value, { aspectRatio }),
                  )
                }
              />
            </>
          )}
          <Text style={layout.muted}>
            Current defaults: {story.language} · {story.style} ·{" "}
            {story.aspectRatio}
          </Text>
          <Field
            label="Characters & wardrobe"
            multiline
            editable={!locked}
            value={story.characters}
            maxLength={2000}
            onChangeText={(characters) =>
              editor.change((value) => updateDefaults(value, { characters }))
            }
          />
          <Field
            label="Location"
            editable={!locked}
            value={story.location}
            maxLength={1000}
            onChangeText={(location) =>
              editor.change((value) => updateDefaults(value, { location }))
            }
          />
          <Field
            label="Continuity guide"
            multiline
            editable={!locked}
            value={story.continuity}
            maxLength={3000}
            onChangeText={(continuity) =>
              editor.change((value) => updateDefaults(value, { continuity }))
            }
          />
        </View>
      ) : null}
      {tab === "Storyboard" ? (
        <View style={layout.stack}>
          <Notice>
            Approve the written scene plan when it feels right. This locks its
            settings, not a generated clip. Changing scene order still requires
            a fresh assembly review during production.
          </Notice>
          {story.scenes.map((scene, index) => (
            <SceneEditor
              key={scene.id}
              scene={scene}
              index={index}
              count={story.scenes.length}
              onPatch={(patch) =>
                editor.change((value) => updateScene(value, scene.id, patch))
              }
              onApprove={() =>
                editor.change((value) => ({
                  ...value,
                  scenes: value.scenes.map((item) =>
                    item.id === scene.id
                      ? { ...item, approved: !item.approved }
                      : item,
                  ),
                }))
              }
              onMove={(direction) =>
                editor.change((value) => moveScene(value, scene.id, direction))
              }
              onDuplicate={() =>
                editor.change((value) => ({
                  ...value,
                  scenes: value.scenes.flatMap((item) =>
                    item.id === scene.id
                      ? [item, { ...item, id: randomUUID(), approved: false }]
                      : [item],
                  ),
                }))
              }
              onRemove={() =>
                editor.change((value) => ({
                  ...value,
                  scenes: value.scenes.filter((item) => item.id !== scene.id),
                }))
              }
            />
          ))}
          <Button
            disabled={story.scenes.length >= 30}
            onPress={() =>
              editor.change((value) => ({
                ...value,
                scenes: [
                  ...value.scenes,
                  {
                    id: randomUUID(),
                    title: `Scene ${value.scenes.length + 1}`,
                    prompt: "",
                    duration: 6,
                    framing: "Wide shot",
                    motion: "Static camera",
                    sound: "",
                    transition: "Straight cut",
                    approved: false,
                  },
                ],
              }))
            }
          >
            ＋ Add a scene
          </Button>
        </View>
      ) : null}
      {tab === "Versions" ? (
        <View style={layout.stack}>
          <Notice>
            Autosave keeps the current draft on this device. “Save a version”
            creates a separate snapshot. The latest 20 snapshots are retained.
            Restore first saves your current draft as a recovery snapshot.
          </Notice>
          {!project.versions.length ? (
            <Text style={layout.text}>
              No snapshots yet. Save a version to keep this point in your story.
            </Text>
          ) : null}
          {project.versions.map((version) => (
            <View key={version.id} style={layout.card}>
              <Text style={layout.heading}>{version.story.title}</Text>
              <Text style={layout.muted}>
                {new Date(version.savedAt).toLocaleString()} ·{" "}
                {version.story.scenes.length} scenes · {version.story.style}
              </Text>
              <Text style={layout.text}>
                {version.story.synopsis || "No scenario text."}
              </Text>
              <Text style={layout.muted}>
                Scene sequence:{" "}
                {version.story.scenes.map((scene) => scene.title).join(" → ") ||
                  "No scenes"}
              </Text>
              <Button secondary onPress={() => setRestoreId(version.id)}>
                Review restore
              </Button>
              {restoreId === version.id ? (
                <View style={layout.stack}>
                  <Notice>
                    This will restore the story, settings, scenes and storyboard
                    approvals from this snapshot. Your current draft will be
                    saved first.
                  </Notice>
                  <View style={layout.row}>
                    <Button
                      onPress={() => {
                        putProject(
                          restoreVersion(
                            project,
                            version.id,
                            randomUUID(),
                            new Date().toISOString(),
                          ),
                        );
                        editor.resetHistory();
                        setRestoreId(null);
                      }}
                    >
                      Restore this version
                    </Button>
                    <Button secondary onPress={() => setRestoreId(null)}>
                      Cancel
                    </Button>
                  </View>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
      {tab === "Production" ? (
        <View style={layout.card}>
          <Text style={layout.heading}>Plan first. Produce with care.</Text>
          <Text style={layout.text}>
            Your storyboard is a preparation draft. Film orders and video
            generation are not available in this local preview.
          </Text>
          <Text style={layout.muted}>
            Before production: approve the brief, confirm reference permissions,
            verify the provider’s supported settings, and agree the price,
            revisions and delivery scope.
          </Text>
          <Notice>
            Uploads, accounts, payment, Grok generation, clip review and secure
            delivery need backend integration. No payment or generation job has
            been submitted.
          </Notice>
          <Button disabled onPress={() => undefined}>
            Film production · Not connected
          </Button>
        </View>
      ) : null}
    </>
  );
}
