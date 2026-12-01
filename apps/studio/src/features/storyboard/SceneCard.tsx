import { useState } from "react";
import { Text, View } from "react-native";
import type { Scene } from "../../domain/models";
import { Button, Field, Notice } from "../../ui/components";
import { layout } from "../../ui/theme";

export function SceneCard({
  scene,
  index,
  onApprove,
  onRevise,
  onAdditionApproval,
}: {
  scene: Scene;
  index: number;
  onApprove(): void;
  onRevise(request: string, replacement: string): void;
  onAdditionApproval(): void;
}) {
  const [revising, setRevising] = useState(false);
  const [request, setRequest] = useState("");
  const [replacement, setReplacement] = useState(scene.prompt);
  return (
    <View style={layout.card}>
      <Text style={layout.eyebrow}>
        SCENE {index + 1} · CHAPTER {scene.chapter ?? 1} · {scene.duration}{" "}
        SECONDS
      </Text>
      <Text style={layout.heading}>{scene.title}</Text>
      <Text style={layout.text}>
        {scene.prompt || "This scene still needs a description."}
      </Text>
      <Text style={layout.muted}>
        {scene.approved ? "✓ Scene plan approved" : "Needs your review"} ·
        Written preview, not generated footage
      </Text>
      {scene.source ? (
        <Text style={layout.muted}>
          Source: page {scene.source.page}.{" "}
          {scene.prompt === scene.source.excerpt
            ? "Original excerpt."
            : "Changed from the source; approval as an adaptation is required."}
        </Text>
      ) : (
        <Text style={layout.muted}>
          Based on your story or template; confirm factual details before
          approval.
        </Text>
      )}
      {scene.creativeAddition ? (
        <>
          <Notice>
            This scene is an adaptation or creative addition. Confirm the
            invented or revised details explicitly.
          </Notice>
          <Button secondary onPress={onAdditionApproval}>
            {scene.additionApproved
              ? "Withdraw addition approval"
              : "Approve these creative details"}
          </Button>
        </>
      ) : null}
      <View style={layout.row}>
        <Button
          secondary
          disabled={
            !scene.prompt.trim() ||
            (!!scene.creativeAddition && !scene.additionApproved)
          }
          onPress={onApprove}
        >
          {scene.approved ? "Unlock & clear approval" : "Approve scene plan"}
        </Button>
        <Button
          secondary
          onPress={() => {
            setReplacement(scene.prompt);
            setRevising((value) => !value);
          }}
        >
          Fix this moment
        </Button>
      </View>
      {revising ? (
        <View style={layout.stack}>
          <Field
            label="What would you like to change?"
            multiline
            maxLength={2000}
            value={request}
            onChangeText={setRequest}
            placeholder="Keep the rain, but move this scene to the veranda."
          />
          <Notice>
            Automatic rewriting is not connected. Enter the replacement
            description below and compare it with the current scene above.
            Accepting changes only this scene and saves a recovery version.
          </Notice>
          <Field
            label="Replacement scene preview"
            multiline
            maxLength={4000}
            value={replacement}
            onChangeText={setReplacement}
          />
          <Button
            disabled={
              !request.trim() ||
              !replacement.trim() ||
              replacement === scene.prompt
            }
            onPress={() => {
              onRevise(request, replacement);
              setRevising(false);
            }}
          >
            Accept replacement scene
          </Button>
          <Button secondary onPress={() => setRevising(false)}>
            Keep current scene
          </Button>
        </View>
      ) : null}
    </View>
  );
}
