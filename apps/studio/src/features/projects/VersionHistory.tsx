import { useState } from "react";
import { Text, View } from "react-native";
import type { Project } from "../../domain/models";
import { Button, Notice } from "../../ui/components";
import { layout } from "../../ui/theme";

export function VersionHistory({
  project,
  onRestore,
}: {
  project: Project;
  onRestore(id: string): void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <View style={layout.stack}>
      <Notice>
        The latest 20 snapshots are retained. Restoring saves a recovery
        snapshot first and clears whole-plan approval so the restored scope can
        be reviewed again.
      </Notice>
      {!project.versions.length ? (
        <Text style={layout.text}>
          Save a version to keep a milestone in your story.
        </Text>
      ) : null}
      {project.versions.map((version) => (
        <View key={version.id} style={layout.card}>
          <Text style={layout.heading}>{version.story.title}</Text>
          <Text style={layout.muted}>
            {new Date(version.savedAt).toLocaleString()} ·{" "}
            {version.story.scenes.length} scenes
          </Text>
          <Text style={layout.text}>
            {version.story.synopsis || "No summary yet."}
          </Text>
          <Text style={layout.muted}>
            Sequence:{" "}
            {version.story.scenes.map((scene) => scene.title).join(" → ") ||
              "No scenes"}
          </Text>
          <Button secondary onPress={() => setSelected(version.id)}>
            Review restore
          </Button>
          {selected === version.id ? (
            <View style={layout.stack}>
              <Notice>
                Replace the current draft with this version? The current draft
                will be saved first.
              </Notice>
              <Button
                onPress={() => {
                  onRestore(version.id);
                  setSelected(null);
                }}
              >
                Restore this version
              </Button>
              <Button secondary onPress={() => setSelected(null)}>
                Cancel
              </Button>
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}
