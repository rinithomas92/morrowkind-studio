import type { ReactNode } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";
import { router, usePathname } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStudio } from "../state/StudioProvider";
import { Button, Chip, Notice } from "./components";
import { colors, layout } from "./theme";

export function Screen({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const path = usePathname();
  const { ready, error, saveState, retry } = useStudio();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ borderBottomWidth: 1, borderColor: colors.border }}>
          <View
            style={{
              width: "100%",
              maxWidth: 1280,
              alignSelf: "center",
              padding: width < 600 ? 20 : 32,
              gap: 22,
            }}
          >
            <View style={[layout.row, { justifyContent: "space-between" }]}>
              <View style={{ gap: 6 }}>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 20,
                    fontWeight: "600",
                    letterSpacing: 4,
                  }}
                >
                  ◔ MORROWKIND
                </Text>
                <Text
                  style={{
                    color: colors.muted,
                    fontSize: 11,
                    letterSpacing: 3,
                  }}
                >
                  YOUR PERSONAL STORY STUDIO
                </Text>
              </View>
              <Text
                accessibilityLiveRegion="polite"
                style={{
                  color: saveState === "error" ? colors.danger : colors.muted,
                  fontSize: 13,
                }}
              >
                {saveState === "saving"
                  ? "Saving on this device…"
                  : saveState === "saved"
                    ? "● Local workspace"
                    : saveState === "error"
                      ? "Save needs attention"
                      : "Opening workspace…"}
              </Text>
            </View>
            <View style={layout.row}>
              <Chip
                selected={path === "/social"}
                onPress={() => router.navigate("/social")}
              >
                Social studio
              </Chip>
              <Chip
                selected={path === "/"}
                onPress={() => router.navigate("/")}
              >
                Discover
              </Chip>
              <Chip
                selected={path === "/projects"}
                onPress={() => router.navigate("/projects")}
              >
                My stories
              </Chip>
              <Chip
                selected={path === "/new"}
                onPress={() => router.navigate("/new")}
              >
                Create a story
              </Chip>
            </View>
          </View>
        </View>
        <View
          style={{
            width: "100%",
            maxWidth: 1280,
            alignSelf: "center",
            padding: width < 600 ? 20 : 32,
            paddingBottom: 64,
            gap: 28,
          }}
        >
          {error ? (
            <View style={layout.stack}>
              <Notice>{error}</Notice>
              <Button secondary onPress={retry}>
                Retry local storage
              </Button>
            </View>
          ) : null}
          {ready ? (
            children
          ) : (
            <Text style={layout.muted}>
              Your drafts will appear after local storage opens.
            </Text>
          )}
          <View
            style={{
              borderTopWidth: 1,
              borderColor: colors.border,
              paddingTop: 24,
              marginTop: 24,
              gap: 6,
            }}
          >
            <Text style={layout.eyebrow}>
              MADE FOR THE STORIES THAT MATTER.
            </Text>
            <Text style={layout.muted}>
              Drafts stay on this device. Social studio can connect to your
              local AI server. Accounts and cloud backup are not connected.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
