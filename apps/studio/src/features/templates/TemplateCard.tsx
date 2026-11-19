import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import type { Template } from "../../domain/models";
import { colors, layout, serif } from "../../ui/theme";
import { useStudio } from "../../state/StudioProvider";

export function TemplateCard({
  template,
  width,
}: {
  template: Template;
  width: number | "100%";
}) {
  const { library, toggleFavourite } = useStudio();
  const favourite = library.favourites.includes(template.id);
  return (
    <View
      style={{
        width,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        overflow: "hidden",
        backgroundColor: colors.surface,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Preview ${template.story.title}`}
        onPress={() =>
          router.push({
            pathname: "/template/[id]",
            params: { id: template.id },
          })
        }
      >
        <View
          style={{
            height: 165,
            backgroundColor: template.accent + "18",
            overflow: "hidden",
            padding: 20,
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              position: "absolute",
              width: 200,
              height: 200,
              borderRadius: 100,
              borderWidth: 1,
              borderColor: template.accent + "40",
              right: -15,
              top: -70,
            }}
          />
          <View
            style={{
              position: "absolute",
              width: 140,
              height: 140,
              borderRadius: 70,
              borderWidth: 1,
              borderColor: template.accent + "40",
              right: 15,
              top: -40,
            }}
          />
          <Text
            style={{ color: template.accent, fontSize: 50, fontFamily: serif }}
          >
            {template.symbol}
          </Text>
          <Text
            style={{ color: template.accent, letterSpacing: 2, fontSize: 11 }}
          >
            STORYBOARD PREVIEW
          </Text>
        </View>
        <View style={{ padding: 20, gap: 9, minHeight: 174 }}>
          <Text
            style={{ color: template.accent, fontSize: 12, fontWeight: "600" }}
          >
            {template.category.toUpperCase()}
          </Text>
          <Text style={{ color: colors.text, fontSize: 24, fontFamily: serif }}>
            {template.story.title}
          </Text>
          <Text style={layout.muted}>{template.story.synopsis}</Text>
        </View>
      </Pressable>
      <View
        style={[
          layout.row,
          {
            paddingHorizontal: 20,
            paddingBottom: 14,
            justifyContent: "space-between",
          },
        ]}
      >
        <Text style={{ color: colors.muted, fontSize: 13 }}>
          {template.story.scenes.reduce(
            (sum, scene) => sum + scene.duration,
            0,
          )}{" "}
          sec · {template.story.scenes.length} scenes
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${favourite ? "Unsave" : "Save"} ${template.story.title}`}
          accessibilityState={{ selected: favourite }}
          onPress={() => toggleFavourite(template.id)}
          style={{
            minWidth: 48,
            minHeight: 48,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: colors.accent, fontSize: 24 }}>
            {favourite ? "♥" : "♡"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
