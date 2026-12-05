import { Text, View } from "react-native";
import { Button, Notice } from "../../ui/components";
import { layout } from "../../ui/theme";
import { videoUrl, type Job } from "./api";

export function GenerationHistory({
  jobs,
  busy,
  onRefresh,
  onLoadScript,
  onOpenVideo,
}: {
  jobs: Job[];
  busy: boolean;
  onRefresh(job: Job): void;
  onLoadScript(job: Job): void;
  onOpenVideo(url: string): void;
}) {
  if (!jobs.length) return null;
  return (
    <View style={layout.card}>
      <Text style={layout.heading}>Generation history</Text>
      <Text style={layout.muted}>
        Jobs survive a server restart. Refresh a pending shot to check progress.
        Download completed videos promptly; provider links expire. Unconfirmed
        jobs are never automatically resubmitted.
      </Text>
      {jobs.map((job) => {
        const url = videoUrl(job);
        return (
          <View key={job.id} style={{ gap: 8 }}>
            <Text selectable style={layout.text}>
              {job.kind} · {job.state} · {job.created}
            </Text>
            <Text selectable style={layout.muted}>
              {job.id}
            </Text>
            {job.state === "unknown" && (
              <Notice>
                Check provider usage before starting again; this submission may
                have been charged.
              </Notice>
            )}
            {job.state === "pending" && (
              <Button secondary disabled={busy} onPress={() => onRefresh(job)}>
                Refresh video status
              </Button>
            )}
            {job.kind === "script" && job.state === "done" && (
              <Button
                secondary
                disabled={busy}
                onPress={() => onLoadScript(job)}
              >
                Load this script
              </Button>
            )}
            {url && (
              <Button
                secondary
                disabled={busy}
                onPress={() => onOpenVideo(url)}
              >
                Open generated video
              </Button>
            )}
          </View>
        );
      })}
    </View>
  );
}
