import { Text, View } from "react-native";
import { Button, Field } from "../../ui/components";
import { layout } from "../../ui/theme";
import type { SocialScript } from "./schema";

type Beat = SocialScript["beats"][number];
export function BeatCard({
  beat,
  index,
  start,
  disabled,
  canGenerate,
  onChange,
  onGenerate,
}: {
  beat: Beat;
  index: number;
  start: number;
  disabled: boolean;
  canGenerate: boolean;
  onChange(patch: Partial<Beat>): void;
  onGenerate(): void;
}) {
  return (
    <View style={layout.card}>
      <Text style={layout.eyebrow}>
        {String(index + 1).padStart(2, "0")} · {start}–{start + beat.seconds}s ·{" "}
        {beat.label}
      </Text>
      <Field
        label={`Narration ${index + 1}`}
        multiline
        value={beat.narration}
        maxLength={1000}
        editable={!disabled}
        onChangeText={(narration) => onChange({ narration })}
      />
      <Field
        label={`On-screen text ${index + 1}`}
        value={beat.overlay}
        maxLength={160}
        editable={!disabled}
        onChangeText={(overlay) => onChange({ overlay })}
      />
      <Field
        label={`Grok visual direction ${index + 1}`}
        multiline
        value={beat.visual}
        maxLength={2000}
        editable={!disabled}
        onChangeText={(visual) => onChange({ visual })}
      />
      <View style={layout.row}>
        <Button
          secondary
          disabled={disabled || beat.seconds <= 1}
          label={`Shorten shot ${index + 1}`}
          onPress={() => onChange({ seconds: beat.seconds - 1 })}
        >
          − 1s
        </Button>
        <Text style={layout.text}>{beat.seconds}s</Text>
        <Button
          secondary
          disabled={disabled || beat.seconds >= 15}
          label={`Lengthen shot ${index + 1}`}
          onPress={() => onChange({ seconds: beat.seconds + 1 })}
        >
          + 1s
        </Button>
        <Button disabled={disabled || !canGenerate} onPress={onGenerate}>
          Generate shot {index + 1} with Grok
        </Button>
      </View>
    </View>
  );
}
