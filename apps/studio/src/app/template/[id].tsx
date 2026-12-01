import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { randomUUID } from "expo-crypto";
import { templates } from "../../features/templates/catalogue";
import { createProject } from "../../domain/projects";
import { useStudio } from "../../state/StudioProvider";
import { Screen } from "../../ui/Screen";
import { Button, Notice } from "../../ui/components";
import { layout } from "../../ui/theme";

export default function TemplateDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const template = templates.find((item) => item.id === id);
  const { putProject } = useStudio();
  if (!template)
    return (
      <Screen>
        <Text style={layout.title}>Template not found</Text>
      </Screen>
    );
  const start = () => {
    const project = createProject(
      randomUUID(),
      new Date().toISOString(),
      template,
    );
    putProject(project);
    router.push({ pathname: "/project/[id]", params: { id: project.id } });
  };
  return (
    <Screen>
      <Text style={layout.eyebrow}>
        {template.category.toUpperCase()} / SAMPLE V{template.version}
      </Text>
      <Text style={layout.title}>{template.story.title}</Text>
      <Text style={layout.text}>{template.story.synopsis}</Text>
      <View style={layout.row}>
        <Button onPress={start}>Make this story yours →</Button>
        <Button secondary onPress={() => router.back()}>
          Back
        </Button>
      </View>
      <Notice>
        Storyboard-only preview. Personalising creates your own copy; the
        original template stays unchanged. No video is generated or purchased.
      </Notice>
      <Text style={layout.heading}>
        A story in {template.story.scenes.length} scenes
      </Text>
      {template.story.scenes.map((scene, index) => (
        <View key={scene.id} style={layout.card}>
          <Text style={layout.eyebrow}>
            SCENE {String(index + 1).padStart(2, "0")} / {scene.duration}{" "}
            SECONDS
          </Text>
          <Text style={layout.heading}>{scene.title}</Text>
          <Text style={layout.text}>{scene.prompt}</Text>
          <Text style={layout.muted}>
            {scene.framing} · {scene.motion}
          </Text>
        </View>
      ))}
      <Notice>{template.story.continuity}</Notice>
      <Notice>
        Planning sample; generation testing and regional review are pending.
        Required input: your intended story and review of personal details.
        Optional input: character names, location, wardrobe and narration. Use
        only references you have permission to use. No reference media is
        uploaded in this preview. Production cost requires a measured quote.
      </Notice>
    </Screen>
  );
}
