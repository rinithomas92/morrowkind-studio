import { Platform, StyleSheet } from "react-native";

export const colors = {
  background: "#0D1222",
  surface: "#161D31",
  raised: "#1D2640",
  border: "#303A52",
  text: "#F1F0F6",
  muted: "#AFB8CF",
  accent: "#C7B8F0",
  ink: "#211B37",
  success: "#A8D6C2",
  danger: "#F1A9AB",
};
export const serif = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});
export const layout = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  stack: { gap: 20 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 24,
    gap: 16,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 43,
    fontFamily: serif,
  },
  heading: { color: colors.text, fontSize: 22, fontWeight: "600" },
  text: { color: colors.text, fontSize: 16, lineHeight: 25 },
  muted: { color: colors.muted, fontSize: 15, lineHeight: 24 },
  eyebrow: {
    color: colors.accent,
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "700",
  },
});
