import { Text, View } from "react-native";
import type { Story } from "../../domain/models";
import { formatRuntime, getBrief, plannedSeconds } from "../../domain/planning";
import { Button, Notice } from "../../ui/components";
import { layout } from "../../ui/theme";

export function FilmReadiness({ story }: { story: Story }) {
  const brief = getBrief(story);
  return (
    <View style={layout.stack}>
      <Text style={layout.heading}>Your film, before production</Text>
      <View style={layout.card}>
        <Text style={layout.text}>Mode: {brief.productionMode}</Text>
        <Text style={layout.text}>
          Requested: {formatRuntime(brief.targetSeconds)} · Planned:{" "}
          {formatRuntime(plannedSeconds(story))}
        </Text>
        <Text style={layout.text}>
          Language: {story.language} · {story.style} · {story.aspectRatio}
        </Text>
        <Text style={layout.text}>
          Captions: {brief.captions ? "Requested" : "Not requested"} · Audience:{" "}
          {brief.audience}
        </Text>
        <Text style={layout.text}>
          Budget preference:{" "}
          {brief.budgetPaise === null
            ? "Not set"
            : `₹${(brief.budgetPaise / 100).toFixed(2)}`}
        </Text>
        <Text style={layout.muted}>
          No production estimate exists. No payment, reservation or generation
          job has been created.
        </Text>
      </View>
      <Text style={layout.text}>
        {story.planApproval
          ? `Written plan approved ${new Date(story.planApproval.approvedAt).toLocaleString()}.`
          : "Written plan still needs approval in Preview."}
      </Text>
      {[
        "Short generated sample — not connected",
        "Full production quote and spending cap — not connected",
        "GPT planning and Grok shot generation — not connected",
        "Resumable chapter jobs and accepted takes — not connected",
        "1080p assembly, quality review and captions — not connected",
        "Film download and WhatsApp export — not connected",
      ].map((item) => (
        <Text key={item} style={layout.muted}>
          ○ {item}
        </Text>
      ))}
      <Notice>
        Approve a real short sample and a measured quote before paying for full
        production. ₹999 for 60 minutes remains unproven. Selecting mixed media
        is optional; cinematic requests will not be silently replaced by
        slideshows. Native and upscaled resolution must be disclosed in the
        eventual quote.
      </Notice>
      <Button disabled onPress={() => undefined}>
        Generate film · Not connected
      </Button>
    </View>
  );
}
