import { useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { randomUUID } from "expo-crypto";
import {
  languages,
  type Language,
  type SourceDocument,
  type Brief,
} from "../domain/models";
import { createProject } from "../domain/projects";
import { defaultBrief, draftScenes } from "../domain/planning";
import { memoryQuestions } from "../features/memories/questions";
import { BriefFields } from "../features/planning/BriefFields";
import { SourceEditor } from "../features/sources/SourceEditor";
import { useStudio } from "../state/StudioProvider";
import { Screen } from "../ui/Screen";
import { Button, Choice, Field, Notice } from "../ui/components";
import { layout } from "../ui/theme";

const intents = {
  "Tell my story": "story",
  "Promote my business": "business",
  "Create from a document": "document",
} as const;
export default function NewStory() {
  const params = useLocalSearchParams<{ mode?: string }>();
  return (
    <Screen>
      <NewStoryForm key={params.mode ?? "story"} initialMode={params.mode} />
    </Screen>
  );
}
function NewStoryForm({ initialMode }: { initialMode?: string }) {
  const intent =
    initialMode === "business" || initialMode === "document"
      ? initialMode
      : "story";
  const [brief, setBrief] = useState<Brief>({
    ...defaultBrief,
    intent,
    audience:
      intent === "business"
        ? "Customers"
        : intent === "document"
          ? "Students"
          : "Family & friends",
  });
  const [title, setTitle] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [language, setLanguage] = useState<Language>("English");
  const [guided, setGuided] = useState(initialMode === "memory");
  const [answers, setAnswers] = useState(["", "", ""]);
  const [source, setSource] = useState<SourceDocument>();
  const [validBudget, setValidBudget] = useState(true);
  const { putProject } = useStudio();
  const create = () => {
    if (!title.trim() || !validBudget) return;
    const project = createProject(randomUUID(), new Date().toISOString());
    project.story = {
      ...project.story,
      title: title.trim(),
      language,
      brief,
      synopsis:
        brief.intent === "story" && guided
          ? answers.filter(Boolean).join("\n\n")
          : synopsis,
      location: brief.intent === "story" && guided ? (answers[0] ?? "") : "",
      characters: brief.intent === "story" && guided ? (answers[1] ?? "") : "",
      sourceDocument: brief.intent === "document" ? source : undefined,
    };
    project.story.scenes = draftScenes(project.story, randomUUID);
    putProject(project);
    router.replace({ pathname: "/project/[id]", params: { id: project.id } });
  };
  return (
    <>
      <Text style={layout.eyebrow}>STORY → PEOPLE → PREVIEW → FILM</Text>
      <Text style={layout.title}>Begin with what matters.</Text>
      <Text style={layout.muted}>
        No prompts to write. Tell us what you want to say, then review your
        people and scene plan.
      </Text>
      <View style={layout.card}>
        <Choice
          label="What would you like to make?"
          values={Object.keys(intents) as (keyof typeof intents)[]}
          value={
            Object.entries(intents).find(
              ([, value]) => value === brief.intent,
            )?.[0] ?? "Tell my story"
          }
          onChange={(label) =>
            setBrief({
              ...brief,
              intent: intents[label as keyof typeof intents],
            })
          }
        />
        <Field
          label="Give your story a name"
          placeholder={
            brief.intent === "business"
              ? "The story behind our bakery"
              : "An afternoon worth remembering"
          }
          maxLength={120}
          value={title}
          onChangeText={setTitle}
        />
        <Choice<Language>
          label="Story and question language"
          values={languages}
          value={language}
          onChange={setLanguage}
        />
        <Text style={layout.muted}>
          Questions support four languages. The interface is English; speech
          recognition, narration and lip sync are separate integrations.
        </Text>
        {brief.intent === "story" ? (
          <Choice
            label="How would you like to begin?"
            values={["My own idea", "Interview me"]}
            value={guided ? "Interview me" : "My own idea"}
            onChange={(value) => setGuided(value === "Interview me")}
          />
        ) : null}
        {brief.intent === "story" && guided ? (
          memoryQuestions[language].map((question, index) => (
            <View key={index} style={{ gap: 8 }}>
              <Field
                label={question}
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
            label={
              brief.intent === "business"
                ? "What do you offer, who is it for, and what should viewers do?"
                : brief.intent === "document"
                  ? "What should the film explain from this document?"
                  : "What happens in your story?"
            }
            multiline
            maxLength={8000}
            value={synopsis}
            onChangeText={setSynopsis}
          />
        )}
        {brief.intent === "document" ? (
          <SourceEditor source={source} onChange={setSource} />
        ) : null}
        <BriefFields
          brief={brief}
          onChange={setBrief}
          onBudgetValidity={setValidBudget}
        />
        <Button
          disabled={
            !title.trim() ||
            !validBudget ||
            (brief.intent === "document" && !source)
          }
          onPress={create}
        >
          Continue to my story →
        </Button>
      </View>
      <Notice>
        This local planner arranges your own text into draft scenes; GPT is not
        connected. Short sources stay short. Voice recording, photo/video
        ingestion and cloud backup are not available yet. Drafts are unencrypted
        on this device.
      </Notice>
    </>
  );
}
