import { Text, View } from "react-native";
import type { Scene } from "../../domain/models";
import { Button, Choice, Field } from "../../ui/components";
import { colors, layout } from "../../ui/theme";

type Props = {
  scene: Scene;
  index: number;
  count: number;
  onPatch(patch: Partial<Omit<Scene, "id" | "approved">>): void;
  onApprove(): void;
  onMove(direction: -1 | 1): void;
  onDuplicate(): void;
  onRemove(): void;
};
export function SceneEditor({
  scene,
  index,
  count,
  onPatch,
  onApprove,
  onMove,
  onDuplicate,
  onRemove,
}: Props) {
  return (
    <View style={layout.card}>
      <View style={[layout.row, { justifyContent: "space-between" }]}>
        <Text style={layout.eyebrow}>
          SCENE {String(index + 1).padStart(2, "0")}
        </Text>
        <Text style={{ color: scene.approved ? colors.success : colors.muted }}>
          {scene.approved ? "✓ Storyboard approved · locked" : "Draft scene"}
        </Text>
      </View>
      <Field
        label="Scene name"
        value={scene.title}
        editable={!scene.approved}
        maxLength={120}
        onChangeText={(title) => onPatch({ title })}
      />
      <Field
        label="What do we see? / Scene prompt"
        multiline
        value={scene.prompt}
        editable={!scene.approved}
        maxLength={4000}
        onChangeText={(prompt) => onPatch({ prompt })}
      />
      <View style={layout.row}>
        <Text style={layout.text}>Duration: {scene.duration} seconds</Text>
        <Button
          secondary
          label={`Shorten scene ${index + 1}`}
          disabled={scene.approved || scene.duration <= 1}
          onPress={() => onPatch({ duration: scene.duration - 1 })}
        >
          −
        </Button>
        <Button
          secondary
          label={`Lengthen scene ${index + 1}`}
          disabled={scene.approved || scene.duration >= 30}
          onPress={() => onPatch({ duration: scene.duration + 1 })}
        >
          ＋
        </Button>
      </View>
      <Field
        label="Framing"
        value={scene.framing}
        editable={!scene.approved}
        maxLength={300}
        onChangeText={(framing) => onPatch({ framing })}
      />
      <Field
        label="Camera movement"
        value={scene.motion}
        editable={!scene.approved}
        maxLength={300}
        onChangeText={(motion) => onPatch({ motion })}
      />
      <Field
        label="Sound, dialogue & narration"
        value={scene.sound}
        multiline
        editable={!scene.approved}
        maxLength={1000}
        onChangeText={(sound) => onPatch({ sound })}
      />
      {scene.approved ? (
        <Text style={layout.muted}>Transition: {scene.transition}</Text>
      ) : (
        <Choice
          label="Transition"
          values={["Straight cut", "Dissolve", "Fade to black"]}
          value={scene.transition}
          onChange={(transition) => onPatch({ transition })}
        />
      )}
      <Text style={layout.muted}>
        Inherits project language, style, characters and continuity notes.
        Durations are planning targets, not verified provider limits.
      </Text>
      <View style={layout.row}>
        <Button secondary disabled={!scene.prompt.trim()} onPress={onApprove}>
          {scene.approved
            ? "Unlock & clear approval"
            : "Approve storyboard scene"}
        </Button>
        <Button secondary disabled={index === 0} onPress={() => onMove(-1)}>
          Move up
        </Button>
        <Button
          secondary
          disabled={index === count - 1}
          onPress={() => onMove(1)}
        >
          Move down
        </Button>
        <Button secondary disabled={count >= 600} onPress={onDuplicate}>
          Duplicate
        </Button>
        <Button secondary disabled={scene.approved} onPress={onRemove}>
          Remove
        </Button>
      </View>
    </View>
  );
}
