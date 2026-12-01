import { useState } from "react";
import { Text, View } from "react-native";
import type { Brief } from "../../domain/models";
import { formatRuntime, parseBudget } from "../../domain/planning";
import { Choice, Field, Notice } from "../../ui/components";
import { layout } from "../../ui/theme";

const durations = {
  "30 sec": 30,
  "1 minute": 60,
  "3 minutes": 180,
  "15 minutes": 900,
  "60 minutes": 3600,
} as const;
export function BriefFields({
  brief,
  onChange,
  onBudgetValidity = () => undefined,
}: {
  brief: Brief;
  onChange(brief: Brief): void;
  onBudgetValidity?(valid: boolean): void;
}) {
  const [budgetText, setBudgetText] = useState(
    brief.budgetPaise === null ? "" : String(brief.budgetPaise / 100),
  );
  const [error, setError] = useState<string | null>(null);
  return (
    <View style={layout.stack}>
      <Choice
        label="Who is this for?"
        values={
          ["Family & friends", "Customers", "Students", "Everyone"] as const
        }
        value={brief.audience}
        onChange={(audience) => onChange({ ...brief, audience })}
      />
      <Choice
        label="Requested film length"
        values={Object.keys(durations) as (keyof typeof durations)[]}
        value={
          Object.entries(durations).find(
            ([, seconds]) => seconds === brief.targetSeconds,
          )?.[0] ?? formatRuntime(brief.targetSeconds)
        }
        onChange={(label) =>
          onChange({
            ...brief,
            targetSeconds: durations[label as keyof typeof durations],
          })
        }
      />
      <Text style={layout.muted}>
        Requested: {formatRuntime(brief.targetSeconds)}. This is a planning
        target; it is not a rendered movie.
      </Text>
      <Choice
        label="Memory or imagination?"
        values={["Faithful retelling", "Creative adaptation"] as const}
        value={brief.fidelity}
        onChange={(fidelity) => onChange({ ...brief, fidelity })}
      />
      <Choice
        label="How should the film be made?"
        values={["Generated cinema", "Mixed media"] as const}
        value={brief.productionMode}
        onChange={(productionMode) => onChange({ ...brief, productionMode })}
      />
      <Text style={layout.muted}>
        {brief.productionMode === "Generated cinema"
          ? "Synthetic cinematic scenes. They must be labelled as recreations, not authentic recordings."
          : "An explicitly selected mix of personal footage, photos and generated scenes. Media ingestion and composition are not connected yet."}
      </Text>
      <Choice
        label="Captions in the final film"
        values={["Include captions", "No captions"]}
        value={brief.captions ? "Include captions" : "No captions"}
        onChange={(value) =>
          onChange({ ...brief, captions: value === "Include captions" })
        }
      />
      <Field
        label="Your maximum budget (₹, optional)"
        keyboardType="decimal-pad"
        value={budgetText}
        placeholder="No budget set"
        onChangeText={(text) => {
          setBudgetText(text);
          try {
            const budgetPaise = parseBudget(text);
            setError(null);
            onBudgetValidity(true);
            onChange({ ...brief, budgetPaise });
          } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Invalid budget");
            onBudgetValidity(false);
          }
        }}
      />
      {error ? (
        <Text accessibilityRole="alert" style={layout.text}>
          {error}
        </Text>
      ) : null}
      <Notice>
        ₹999 for a one-hour movie is an affordability research target, not an
        offer or verified production cost. Your budget is a preference, not a
        payment or spending authorisation. No charges are made here.
      </Notice>
    </View>
  );
}
