import { useId, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { colors, layout } from "./theme";

export function Button({
  children,
  onPress,
  secondary = false,
  disabled = false,
  label,
}: {
  children: ReactNode;
  onPress(): void;
  secondary?: boolean;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary ? styles.secondary : styles.primary,
        disabled && { opacity: 0.4 },
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          { color: secondary ? colors.text : colors.ink },
        ]}
      >
        {children}
      </Text>
    </Pressable>
  );
}

export function Chip({
  children,
  selected,
  onPress,
}: {
  children: string;
  selected: boolean;
  onPress(): void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        selected && {
          backgroundColor: colors.accent,
          borderColor: colors.accent,
        },
      ]}
    >
      <Text
        style={{
          color: selected ? colors.ink : colors.muted,
          fontSize: 14,
          fontWeight: "600",
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const id = useId();
  return (
    <View style={{ gap: 8 }}>
      <Text nativeID={id} style={styles.label}>
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityLabelledBy={id}
        placeholderTextColor={colors.muted}
        {...props}
        style={[
          styles.input,
          props.multiline && { minHeight: 110, textAlignVertical: "top" },
          props.editable === false && { opacity: 0.6 },
          props.style,
        ]}
      />
    </View>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <View style={styles.notice}>
      <Text style={layout.muted}>{children}</Text>
    </View>
  );
}

export function Choice<T extends string>({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: readonly T[];
  value: T;
  onChange(value: T): void;
}) {
  return (
    <View style={{ gap: 10 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={layout.row}>
        {values.map((item) => (
          <Chip
            key={item}
            selected={item === value}
            onPress={() => onChange(item)}
          >
            {item}
          </Chip>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  primary: { backgroundColor: colors.accent, borderColor: colors.accent },
  secondary: { backgroundColor: "transparent", borderColor: colors.border },
  buttonText: { fontSize: 15, fontWeight: "600" },
  chip: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
  },
  label: { color: colors.text, fontSize: 15, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    minHeight: 50,
  },
  notice: {
    borderLeftWidth: 3,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 4,
  },
});
