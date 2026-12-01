import { useState } from "react";
import { Text, View } from "react-native";
import { randomUUID } from "expo-crypto";
import { languages, storySchema, type Project } from "../../domain/models";
import {
  checkpoint,
  moveScene,
  restoreVersion,
  updateDefaults,
  updateScene,
} from "../../domain/projects";
import {
  approvalIssues,
  approvePlan,
  draftScenes,
  formatRuntime,
  getBrief,
  makeScene,
  plannedSeconds,
  reviseScene,
} from "../../domain/planning";
import { useStudio } from "../../state/StudioProvider";
import { SceneEditor } from "../storyboard/SceneEditor";
import { SceneCard } from "../storyboard/SceneCard";
import { SourceEditor } from "../sources/SourceEditor";
import { BriefFields } from "../planning/BriefFields";
import { PeopleEditor } from "../planning/PeopleEditor";
import { FilmReadiness } from "../planning/FilmReadiness";
import { VersionHistory } from "./VersionHistory";
import { useProjectEditor } from "./useProjectEditor";
import { Button, Choice, Field, Notice } from "../../ui/components";
import { layout } from "../../ui/theme";

export function ProjectEditor({ project }: { project: Project }) {
  const { putProject, savePreset } = useStudio();
  const editor = useProjectEditor(project);
  const [tab, setTab] = useState("Story");
  const [mode, setMode] = useState("Simple");
  const [page, setPage] = useState(0);
  const [message, setMessage] = useState("");
  const [validBudget, setValidBudget] = useState(true);
  const story = project.story;
  const locked = story.scenes.some((scene) => scene.approved);
  const brief = getBrief(story);
  const issues = approvalIssues(story);
  const currentPage = Math.min(
    page,
    Math.max(0, Math.ceil(story.scenes.length / 10) - 1),
  );
  const offset = currentPage * 10;
  const toggleApproval = (id: string) =>
    editor.change((value) => ({
      ...value,
      scenes: value.scenes.map((scene) =>
        scene.id === id ? { ...scene, approved: !scene.approved } : scene,
      ),
    }));
  return (
    <>
      <Text style={layout.eyebrow}>MOVIE STUDIO / LOCAL PLAN</Text>
      <Text style={layout.title}>{story.title}</Text>
      <Text style={layout.muted}>
        {story.scenes.length} scenes · {formatRuntime(plannedSeconds(story))}{" "}
        planned / {formatRuntime(brief.targetSeconds)} requested ·{" "}
        {story.scenes.filter((scene) => scene.approved).length} approved
      </Text>
      <View style={layout.row}>
        <Button secondary disabled={!editor.canUndo} onPress={editor.undo}>
          Undo
        </Button>
        <Button secondary disabled={!editor.canRedo} onPress={editor.redo}>
          Redo
        </Button>
        <Button
          onPress={() => {
            putProject(
              checkpoint(project, randomUUID(), new Date().toISOString()),
            );
            setMessage("Version saved on this device.");
          }}
        >
          Save a version
        </Button>
        <Button
          secondary
          onPress={() => {
            const preset = storySchema.parse(story);
            preset.planApproval = undefined;
            preset.scenes = preset.scenes.map((scene) => ({
              ...scene,
              approved: false,
              additionApproved: false,
            }));
            savePreset({
              id: randomUUID(),
              createdAt: new Date().toISOString(),
              story: preset,
            });
            setMessage(
              "Saved as a personal template in My stories. Includes source text and people notes; stored only on this device. Latest 50 retained.",
            );
          }}
        >
          Save personal template
        </Button>
      </View>
      {message ? (
        <Text accessibilityLiveRegion="polite" style={layout.muted}>
          {message}
        </Text>
      ) : null}
      <Choice
        label="Creation mode"
        values={["Simple", "Advanced"]}
        value={mode}
        onChange={setMode}
      />
      <Choice
        label="Story → People → Preview → Film"
        values={["Story", "People", "Preview", "Film", "Versions"]}
        value={tab}
        onChange={setTab}
      />
      {editor.error ? (
        <Text accessibilityRole="alert" style={layout.text}>
          {editor.error}
        </Text>
      ) : null}
      {tab === "Story" ? (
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
            label="Your story / script"
            value={story.synopsis}
            multiline
            maxLength={8000}
            onChangeText={(synopsis) =>
              editor.change((value) => updateDefaults(value, { synopsis }))
            }
          />
          {locked ? (
            <Notice>
              Shared settings are locked while scenes are approved. Unlock them
              in Preview before changing the source, people, language, style or
              film brief.
            </Notice>
          ) : (
            <>
              <Choice
                label="Story language"
                values={languages}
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
                label="Picture format"
                values={["16:9", "9:16", "1:1"] as const}
                value={story.aspectRatio}
                onChange={(aspectRatio) =>
                  editor.change((value) =>
                    updateDefaults(value, { aspectRatio }),
                  )
                }
              />
              <BriefFields
                brief={brief}
                onBudgetValidity={setValidBudget}
                onChange={(next) =>
                  editor.change((value) =>
                    updateDefaults(value, { brief: next }),
                  )
                }
              />
            </>
          )}
          {brief.intent === "document" || story.sourceDocument ? (
            <SourceEditor
              source={story.sourceDocument}
              disabled={locked}
              onChange={(sourceDocument) =>
                editor.change((value) =>
                  updateDefaults(value, { sourceDocument }),
                )
              }
            />
          ) : null}
          {!story.scenes.length ? (
            <Button
              disabled={!story.synopsis.trim() && !story.sourceDocument}
              onPress={() => {
                editor.change((value) => ({
                  ...value,
                  scenes: draftScenes(value, randomUUID),
                }));
                setTab("Preview");
              }}
            >
              Arrange my text into scene cards
            </Button>
          ) : null}
          <Button secondary onPress={() => setTab("People")}>
            Continue to People →
          </Button>
        </View>
      ) : null}
      {tab === "People" ? (
        <>
          <PeopleEditor
            story={story}
            locked={locked}
            onChange={(next) =>
              editor.change((value) =>
                updateDefaults(value, {
                  characters: next.characters,
                  location: next.location,
                  continuity: next.continuity,
                  people: next.people,
                }),
              )
            }
          />
          {locked ? (
            <Notice>
              Unlock approved scenes in Preview to change shared people and
              place settings.
            </Notice>
          ) : null}
          <Button onPress={() => setTab("Preview")}>
            Continue to Preview →
          </Button>
        </>
      ) : null}
      {tab === "Preview" ? (
        <View style={layout.stack}>
          <Notice>
            Written storyboard preview only. No generated sample is available.
            Review source accuracy and creative additions before approving the
            plan. Scene timing is a planning target, not a provider capability.
          </Notice>
          {plannedSeconds(story) !== brief.targetSeconds ? (
            <View style={layout.stack}>
              <Notice>
                Your scene plan totals {formatRuntime(plannedSeconds(story))};
                you requested {formatRuntime(brief.targetSeconds)}. Add
                meaningful, approved material or adjust the request. Nothing
                will be repeated to fill the gap.
              </Notice>
              <Button
                secondary
                disabled={
                  plannedSeconds(story) < 15 ||
                  plannedSeconds(story) > 3600 ||
                  locked
                }
                onPress={() =>
                  editor.change((value) => ({
                    ...value,
                    brief: {
                      ...getBrief(value),
                      targetSeconds: plannedSeconds(value),
                    },
                  }))
                }
              >
                Use the current planned length
              </Button>
            </View>
          ) : null}
          {story.scenes.slice(offset, offset + 10).map((scene, i) => (
            <View key={scene.id} style={layout.stack}>
              <SceneCard
                scene={scene}
                index={offset + i}
                onApprove={() => toggleApproval(scene.id)}
                onAdditionApproval={() =>
                  editor.change((value) => ({
                    ...value,
                    scenes: value.scenes.map((item) =>
                      item.id === scene.id
                        ? {
                            ...item,
                            additionApproved: !item.additionApproved,
                            approved: false,
                          }
                        : item,
                    ),
                  }))
                }
                onRevise={(request, replacement) =>
                  editor.change(
                    (value) =>
                      reviseScene(value, scene.id, replacement, request),
                    true,
                  )
                }
              />
              {mode === "Advanced" ? (
                <SceneEditor
                  scene={scene}
                  index={offset + i}
                  count={story.scenes.length}
                  onPatch={(patch) =>
                    editor.change((value) => {
                      const updated = updateScene(value, scene.id, patch);
                      return {
                        ...updated,
                        scenes: updated.scenes.map((item) =>
                          item.id === scene.id &&
                          patch.prompt !== undefined &&
                          patch.prompt !== scene.prompt
                            ? {
                                ...item,
                                creativeAddition:
                                  !!item.source || item.creativeAddition,
                                additionApproved: false,
                              }
                            : item,
                        ),
                      };
                    })
                  }
                  onApprove={() => toggleApproval(scene.id)}
                  onMove={(direction) =>
                    editor.change((value) =>
                      moveScene(value, scene.id, direction),
                    )
                  }
                  onDuplicate={() =>
                    editor.change((value) => ({
                      ...value,
                      scenes: value.scenes.flatMap((item) =>
                        item.id === scene.id
                          ? [
                              item,
                              { ...item, id: randomUUID(), approved: false },
                            ]
                          : [item],
                      ),
                    }))
                  }
                  onRemove={() =>
                    editor.change((value) => ({
                      ...value,
                      scenes: value.scenes.filter(
                        (item) => item.id !== scene.id,
                      ),
                    }))
                  }
                />
              ) : null}
            </View>
          ))}
          <View style={layout.row}>
            <Button
              secondary
              disabled={currentPage === 0}
              onPress={() => setPage(currentPage - 1)}
            >
              Previous scenes
            </Button>
            <Text style={layout.muted}>
              Page {currentPage + 1} of{" "}
              {Math.max(1, Math.ceil(story.scenes.length / 10))}
            </Text>
            <Button
              secondary
              disabled={offset + 10 >= story.scenes.length}
              onPress={() => setPage(currentPage + 1)}
            >
              Next scenes
            </Button>
          </View>
          <Button
            disabled={story.scenes.length >= 600}
            onPress={() => {
              editor.change((value) => ({
                ...value,
                scenes: [
                  ...value.scenes,
                  {
                    ...makeScene(randomUUID(), value.scenes.length),
                    creativeAddition: !!value.sourceDocument,
                  },
                ],
              }));
              setPage(Math.floor(story.scenes.length / 10));
            }}
          >
            Add a scene
          </Button>
          {issues.length ? (
            <View style={layout.card}>
              <Text style={layout.heading}>Before approving your plan</Text>
              {issues.slice(0, 10).map((issue, index) => (
                <Text key={index} style={layout.muted}>
                  • {issue}
                </Text>
              ))}
              {issues.length > 10 ? (
                <Text style={layout.muted}>
                  And {issues.length - 10} more items to review.
                </Text>
              ) : null}
            </View>
          ) : null}
          <Button
            disabled={issues.length > 0 || !validBudget || !!story.planApproval}
            onPress={() => {
              const now = new Date().toISOString();
              putProject(
                checkpoint(
                  { ...project, story: approvePlan(story, randomUUID(), now) },
                  randomUUID(),
                  now,
                ),
              );
              setMessage(
                "Written plan approved and saved as a version. This does not authorise generation or spending.",
              );
            }}
          >
            {story.planApproval
              ? "Written plan approved"
              : "Approve this written plan"}
          </Button>
          <Button secondary onPress={() => setTab("Film")}>
            Continue to Film →
          </Button>
        </View>
      ) : null}
      {tab === "Film" ? <FilmReadiness story={story} /> : null}
      {tab === "Versions" ? (
        <VersionHistory
          project={project}
          onRestore={(id) => {
            putProject(
              restoreVersion(
                project,
                id,
                randomUUID(),
                new Date().toISOString(),
              ),
            );
            editor.resetHistory();
          }}
        />
      ) : null}
    </>
  );
}
