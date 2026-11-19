import { useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { randomUUID } from "expo-crypto";
import type { Language } from "../domain/models";
import { createProject } from "../domain/projects";
import { memoryQuestions } from "../features/memories/questions";
import { useStudio } from "../state/StudioProvider";
import { Screen } from "../ui/Screen";
import { Button, Choice, Field, Notice } from "../ui/components";
import { layout } from "../ui/theme";

export default function NewStory() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [title, setTitle] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [language, setLanguage] = useState<Language>("English");
  const [guided, setGuided] = useState(mode === "memory");
  const [answers, setAnswers] = useState(["", "", ""]);
  const { putProject } = useStudio();
  const create = () => {
    if (!title.trim()) return;
    const project = createProject(randomUUID(), new Date().toISOString());
    project.story = {
      ...project.story,
      title: title.trim(),
      language,
      synopsis: guided ? answers.filter(Boolean).join("\n\n") : synopsis,
      location: guided ? (answers[0] ?? "") : "",
      characters: guided ? (answers[1] ?? "") : "",
    };
    putProject(project);
    router.replace({ pathname: "/project/[id]", params: { id: project.id } });
  };
  return (
    <Screen>
      <Text style={layout.eyebrow}>BEGIN WITH WHAT YOU REMEMBER</Text>
      <Text style={layout.title}>There’s a story only you can tell.</Text>
      <Text style={layout.muted}>
        A few words are enough to begin. You can change every detail later.
      </Text>
      <View style={layout.card}>
        <Choice
          label="How would you like to begin?"
          values={["My own idea", "Guided memory"]}
          value={guided ? "Guided memory" : "My own idea"}
          onChange={(value) => setGuided(value === "Guided memory")}
        />
        <Field
          label="Give your story a name"
          placeholder="An afternoon at grandmother’s house"
          maxLength={120}
          value={title}
          onChangeText={setTitle}
        />
        <Choice<Language>
          label="Story and question language"
          values={["English", "हिन्दी", "मराठी"]}
          value={language}
          onChange={setLanguage}
        />
        {guided ? (
          memoryQuestions[language].map((question, index) => (
            <View key={index} style={{ gap: 8 }}>
              <Field
                label={question}
                placeholder="…"
                multiline
                maxLength={1000}
                value={answers[index]}
                onChangeText={(value) =>
                  setAnswers((current) =>
                    current.map((answer, i) => (i === index ? value : answer)),
                  )
                }
              />
              <Button
                secondary
                onPress={() =>
                  setAnswers((current) =>
                    current.map((answer, i) => (i === index ? "" : answer)),
                  )
                }
              >
                Skip / clear this answer
              </Button>
            </View>
          ))
        ) : (
          <Field
            label="What happens in your story?"
            multiline
            maxLength={8000}
            placeholder="Describe a moment, a person, or an idea…"
            value={synopsis}
            onChangeText={setSynopsis}
          />
        )}
        <Button disabled={!title.trim()} onPress={create}>
          Create local draft →
        </Button>
      </View>
      <Notice>
        Only the details you provide will be saved. These answers do not
        generate scenes automatically. Drafts are stored locally without
        encryption; use sample stories on a shared device.
      </Notice>
    </Screen>
  );
}
