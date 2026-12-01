import { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { templates, categories } from "../features/templates/catalogue";
import { TemplateCard } from "../features/templates/TemplateCard";
import { useStudio } from "../state/StudioProvider";
import { Screen } from "../ui/Screen";
import { Button, Chip, Choice, Field } from "../ui/components";
import { matchesTemplate } from "../features/templates/discovery";
import { colors, layout, serif } from "../ui/theme";

export default function Discover() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All stories");
  const [savedOnly, setSavedOnly] = useState(false);
  const [recentOnly, setRecentOnly] = useState(false);
  const [region, setRegion] = useState("Any region");
  const [style, setStyle] = useState("Any style");
  const [duration, setDuration] = useState("Any length");
  const { library } = useStudio();
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, 1280) - (width < 600 ? 40 : 64);
  const columns = width >= 1000 ? 3 : width >= 700 ? 2 : 1;
  const cardWidth = (contentWidth - (columns - 1) * 20) / columns;
  const filtered = templates.filter(
    (template) =>
      matchesTemplate(template, { query, category, region, style, duration }) &&
      (!recentOnly ||
        library.projects.some(
          (project) => project.origin?.templateId === template.id,
        )) &&
      (!savedOnly || library.favourites.includes(template.id)),
  );

  return (
    <Screen>
      <View style={{ paddingVertical: width < 600 ? 20 : 36, gap: 22 }}>
        <Text style={layout.eyebrow}>A LITTLE MEMORY. A WHOLE WORLD.</Text>
        <Text
          accessibilityRole="header"
          style={{
            fontFamily: serif,
            color: colors.text,
            fontSize: width < 600 ? 42 : 64,
            lineHeight: width < 600 ? 50 : 73,
          }}
        >
          Your imagination.{"\n"}
          <Text style={{ color: colors.accent }}>A story worth keeping.</Text>
        </Text>
        <Text
          style={[
            layout.muted,
            { maxWidth: 600, fontSize: 18, lineHeight: 29 },
          ]}
        >
          Turn a memory, a celebration, or a spark of an idea into a
          thoughtfully planned film. Start with a story. Make it yours.
        </Text>
        <View style={layout.row}>
          <Button
            onPress={() =>
              router.push({ pathname: "/new", params: { mode: "story" } })
            }
          >
            Tell my story
          </Button>
          <Button
            secondary
            onPress={() =>
              router.push({ pathname: "/new", params: { mode: "business" } })
            }
          >
            Promote my business
          </Button>
          <Button
            secondary
            onPress={() =>
              router.push({ pathname: "/new", params: { mode: "document" } })
            }
          >
            Create from a document
          </Button>
        </View>
      </View>
      <View
        style={[
          layout.row,
          {
            paddingVertical: 22,
            borderTopWidth: 1,
            borderBottomWidth: 1,
            borderColor: colors.border,
            justifyContent: "space-between",
          },
        ]}
      >
        {["01  Story", "02  People", "03  Preview", "04  Film"].map((label) => (
          <Text key={label} style={{ color: colors.muted, fontSize: 15 }}>
            {label}
          </Text>
        ))}
      </View>
      <View
        style={[layout.row, { justifyContent: "space-between", marginTop: 12 }]}
      >
        <View style={{ gap: 8 }}>
          <Text style={layout.eyebrow}>THE STORY COLLECTION</Text>
          <Text accessibilityRole="header" style={layout.title}>
            Every story starts somewhere.
          </Text>
        </View>
        <Text style={layout.muted}>{templates.length} sample templates</Text>
      </View>
      <Field
        label="Find a story"
        placeholder="Search memories, festivals, places…"
        value={query}
        onChangeText={setQuery}
      />
      <View style={layout.row}>
        {categories.map((item) => (
          <Chip
            key={item}
            selected={category === item}
            onPress={() => setCategory(item)}
          >
            {item}
          </Chip>
        ))}
        <Chip
          selected={savedOnly}
          onPress={() => setSavedOnly((value) => !value)}
        >
          ♡ Saved
        </Chip>
        <Chip
          selected={recentOnly}
          onPress={() => setRecentOnly((value) => !value)}
        >
          Recently used
        </Chip>
      </View>
      <Choice
        label="Region"
        values={["Any region", "Kerala", "India"]}
        value={region}
        onChange={setRegion}
      />
      <Choice
        label="Visual style"
        values={["Any style", "Cinematic", "Illustration", "Documentary"]}
        value={style}
        onChange={setStyle}
      />
      <Choice
        label="Planned duration"
        values={["Any length", "Under 30 sec", "30 sec or more"]}
        value={duration}
        onChange={setDuration}
      />
      <Text style={layout.muted}>
        All samples can be planned in English, Hindi, Marathi or Malayalam.
        Generated narration and regional cultural review are not verified.
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 20 }}>
        {filtered.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            width={cardWidth}
          />
        ))}
      </View>
      {!filtered.length ? (
        <View style={layout.card}>
          <Text style={layout.heading}>A different beginning?</Text>
          <Text style={layout.muted}>
            No stories match these filters. Try another word or start with your
            own idea.
          </Text>
          <Button
            secondary
            onPress={() => {
              setQuery("");
              setCategory("All stories");
              setSavedOnly(false);
              setRecentOnly(false);
              setRegion("Any region");
              setStyle("Any style");
              setDuration("Any length");
            }}
          >
            Clear filters
          </Button>
        </View>
      ) : null}
      <Text style={layout.muted}>
        These are editable storyboard samples, not generated films. The 1,000
        reviewed templates required for launch are still to be authored and
        validated.
      </Text>
    </Screen>
  );
}
