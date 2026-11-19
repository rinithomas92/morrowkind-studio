import { Text } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useStudio } from "../../state/StudioProvider";
import { ProjectEditor } from "../../features/projects/ProjectEditor";
import { Screen } from "../../ui/Screen";
import { Button } from "../../ui/components";
import { layout } from "../../ui/theme";

export default function ProjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { library, ready } = useStudio();
  const project = library.projects.find((item) => item.id === id);
  return (
    <Screen>
      {project ? (
        <ProjectEditor key={project.id} project={project} />
      ) : ready ? (
        <>
          <Text style={layout.title}>This story isn’t on this device.</Text>
          <Button onPress={() => router.replace("/projects")}>
            Open my stories
          </Button>
        </>
      ) : null}
    </Screen>
  );
}
