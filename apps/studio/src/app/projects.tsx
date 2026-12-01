import { useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { useStudio } from "../state/StudioProvider";
import { Screen } from "../ui/Screen";
import { Button, Notice } from "../ui/components";
import { layout } from "../ui/theme";
import { randomUUID } from "expo-crypto";
import { createFromPreset } from "../domain/projects";

export default function Projects() {
  const { library, deleteProject, putProject, deletePreset } = useStudio();
  const [deleting, setDeleting] = useState<string | null>(null);
  return (
    <Screen>
      <Text style={layout.eyebrow}>YOUR WORKSPACE</Text>
      <Text style={layout.title}>Stories you’re making your own.</Text>
      <View style={layout.row}>
        <Button onPress={() => router.push("/new")}>＋ New story</Button>
      </View>
      {!library.projects.length ? (
        <View style={layout.card}>
          <Text style={layout.heading}>Your first story is waiting.</Text>
          <Text style={layout.muted}>
            Choose a template or begin with a memory. Your local drafts will
            live here.
          </Text>
          <Button secondary onPress={() => router.navigate("/")}>
            Explore the collection
          </Button>
        </View>
      ) : null}
      {library.projects.map((project) => (
        <View key={project.id} style={layout.card}>
          <Text style={layout.eyebrow}>
            LOCAL DRAFT · {project.story.scenes.length} SCENES
          </Text>
          <Text style={layout.heading}>{project.story.title}</Text>
          <Text numberOfLines={2} style={layout.muted}>
            {project.story.synopsis || "Your story is just beginning."}
          </Text>
          <Text style={layout.muted}>
            Updated {new Date(project.updatedAt).toLocaleString()} ·{" "}
            {project.versions.length} saved versions
          </Text>
          <View style={layout.row}>
            <Button
              onPress={() =>
                router.push({
                  pathname: "/project/[id]",
                  params: { id: project.id },
                })
              }
            >
              Open story →
            </Button>
            <Button secondary onPress={() => setDeleting(project.id)}>
              Delete draft
            </Button>
          </View>
          {deleting === project.id ? (
            <View style={layout.stack}>
              <Notice>
                Delete this story and its saved versions from this device? This
                cannot be undone.
              </Notice>
              <View style={layout.row}>
                <Button
                  onPress={() => {
                    deleteProject(project.id);
                    setDeleting(null);
                  }}
                >
                  Confirm delete
                </Button>
                <Button secondary onPress={() => setDeleting(null)}>
                  Keep story
                </Button>
              </View>
            </View>
          ) : null}
        </View>
      ))}
      <Text style={layout.heading}>My personal templates</Text>
      <Text style={layout.muted}>
        Reusable copies saved on this device. They are not part of the reviewed
        public catalogue. Deleting a story does not delete copies saved here.
      </Text>
      {library.presets.map((preset) => (
        <View key={preset.id} style={layout.card}>
          <Text style={layout.heading}>{preset.story.title}</Text>
          <Text style={layout.muted}>
            {preset.story.scenes.length} scenes · Personal template
          </Text>
          <Button
            onPress={() => {
              const project = createFromPreset(
                randomUUID(),
                new Date().toISOString(),
                preset,
              );
              putProject(project);
              router.push({
                pathname: "/project/[id]",
                params: { id: project.id },
              });
            }}
          >
            Create story from personal template
          </Button>
          <Button secondary onPress={() => setDeleting(preset.id)}>
            Delete personal template
          </Button>
          {deleting === preset.id ? (
            <View style={layout.stack}>
              <Notice>
                Delete this saved template, including its copied source text and
                people notes?
              </Notice>
              <Button
                onPress={() => {
                  deletePreset(preset.id);
                  setDeleting(null);
                }}
              >
                Confirm template deletion
              </Button>
              <Button secondary onPress={() => setDeleting(null)}>
                Keep template
              </Button>
            </View>
          ) : null}
        </View>
      ))}
    </Screen>
  );
}
