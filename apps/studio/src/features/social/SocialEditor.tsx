import { BeatCard } from "./BeatCard";
import { GenerationHistory } from "./GenerationHistory";
import { useRef, useState } from "react";
import { Linking, Text, View, useWindowDimensions } from "react-native";
import * as Crypto from "expo-crypto";
import { z } from "zod";
import { Button, Choice, Field, Notice } from "../../ui/components";
import { colors, layout } from "../../ui/theme";
import { socialBriefSchema, scriptSchema, type SocialScript } from "./schema";
import { reviewScript, subtitles } from "./review";
import { api, jobSchema, statusSchema, type Job } from "./api";
import { useSocialDraft } from "./useSocialDraft";

export function SocialEditor() {
  const { draft, setDraft, ready, message, saving, save } = useSocialDraft();
  const [connection, setConnection] = useState({
    url: "http://127.0.0.1:8787",
    token: "",
  });
  const [status, setStatus] = useState<z.infer<typeof statusSchema> | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState("");
  const [approved, setApproved] = useState(false);
  const [consent, setConsent] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [showExport, setShowExport] = useState(false);
  const { width } = useWindowDimensions();
  const { brief, script } = draft;
  const review = reviewScript(script, brief);
  const editingDisabled = busy || !ready;
  function editScript(next: SocialScript) {
    setDraft({ ...draft, script: next });
    setApproved(false);
  }
  function editBrief(next: typeof brief) {
    setDraft({ ...draft, brief: next });
    setApproved(false);
  }
  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Request failed.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function remember(job: Job) {
    setJobs((old) => [job, ...old.filter((item) => item.id !== job.id)]);
  }
  async function generate() {
    const input = socialBriefSchema.parse(brief);
    const job = await api(connection, "/scripts", jobSchema, {
      id: Crypto.randomUUID(),
      confirmed: true,
      input,
    });
    remember(job);
    if (job.state === "done") {
      setDraft({
        brief,
        script: scriptSchema.parse(job.result),
        origin: "OpenAI script",
      });
      setApproved(false);
    } else
      throw new Error(
        "Script submission is unconfirmed. Check generation history and provider usage before trying again.",
      );
  }
  return (
    <View style={layout.stack}>
      <View style={{ gap: 12 }}>
        <Text style={layout.eyebrow}>
          SOCIAL STUDIO · WELLNESS & PERSONAL STORIES
        </Text>
        <Text style={layout.title}>Make a small story worth staying for.</Text>
        <Text style={layout.muted}>
          Shape the opening. Earn the payoff. Leave room to breathe. Create with
          OpenAI scripting and Grok video, then learn from your audience.
        </Text>
      </View>
      <View style={[layout.row, { alignItems: "flex-start" }]}>
        <View
          style={[
            layout.card,
            { flex: 1, minWidth: width < 650 ? "100%" : 300 },
          ]}
        >
          <Text style={layout.heading}>01 / Your intention</Text>
          <Field
            label="Story or wellness topic"
            value={brief.topic}
            maxLength={1000}
            editable={!editingDisabled}
            onChangeText={(topic) => editBrief({ ...brief, topic })}
          />
          <Field
            label="Who is this for?"
            value={brief.audience}
            maxLength={500}
            editable={!editingDisabled}
            onChangeText={(audience) => editBrief({ ...brief, audience })}
          />
          {!editingDisabled && (
            <>
              <Choice
                label="Platform"
                values={
                  ["Instagram Reels", "YouTube Shorts", "TikTok"] as const
                }
                value={brief.platform}
                onChange={(platform) => editBrief({ ...brief, platform })}
              />
              <Choice
                label="Target length"
                values={["15", "30", "60"]}
                value={String(brief.seconds)}
                onChange={(seconds) =>
                  editBrief({
                    ...brief,
                    seconds: Number(seconds) as 15 | 30 | 60,
                  })
                }
              />
              <Choice
                label="Purpose"
                values={
                  ["Saves", "Conversation", "Personal connection"] as const
                }
                value={brief.goal}
                onChange={(goal) => editBrief({ ...brief, goal })}
              />
            </>
          )}
          <Field
            label="Language"
            value={brief.language}
            maxLength={60}
            editable={!editingDisabled}
            onChangeText={(language) => editBrief({ ...brief, language })}
          />
          <Field
            label="Your true experience & sources"
            placeholder="What actually happened? Which details may be shared? Add sources for factual wellness claims."
            multiline
            value={brief.facts}
            maxLength={6000}
            editable={!editingDisabled}
            onChangeText={(facts) => editBrief({ ...brief, facts })}
          />
          <Notice>
            Only include personal details you want sent to the providers. A
            ChatGPT subscription does not configure API access.
          </Notice>
          <Button
            disabled={!status?.scriptReady || !consent || editingDisabled}
            onPress={() => void run(generate)}
          >
            Generate script with OpenAI
          </Button>
        </View>
        <View
          style={[
            layout.card,
            { flex: 1, minWidth: width < 650 ? "100%" : 300 },
          ]}
        >
          <Text style={layout.heading}>Connection & generation</Text>
          <Text style={layout.muted}>
            Local editing works without keys. Configure the companion server to
            enable generation. Provider keys belong only on that server.
          </Text>
          <Field
            label="API server address"
            value={connection.url}
            editable={!busy}
            autoCapitalize="none"
            onChangeText={(url) => {
              setConnection({ ...connection, url });
              setStatus(null);
              setConsent(false);
              setJobs([]);
            }}
          />
          <Field
            label="Local server access token"
            value={connection.token}
            secureTextEntry
            editable={!busy}
            autoCapitalize="none"
            onChangeText={(token) => {
              setConnection({ ...connection, token });
              setStatus(null);
              setConsent(false);
              setJobs([]);
            }}
          />
          <Button
            secondary
            disabled={busy || !connection.token}
            onPress={() =>
              void run(async () => {
                setStatus(await api(connection, "/status", statusSchema));
                setJobs(await api(connection, "/jobs", z.array(jobSchema)));
              })
            }
          >
            Connect & recover generation history
          </Button>
          <Notice>
            {status
              ? `OpenAI: ${status.scriptReady ? "ready" : "not configured"} · Grok: ${status.videoReady ? "ready" : "not configured"}. Daily caps: ${status.limits.script} scripts / ${status.limits.video} clips. These are request limits, not a monetary budget.`
              : "Not connected. You can edit and save locally; live generation is unavailable."}
          </Notice>
          <Button
            secondary
            disabled={!status || busy}
            onPress={() => setConsent(!consent)}
          >
            {consent
              ? "✓ Paid generation enabled for this session"
              : "Enable paid calls at my provider’s rates"}
          </Button>
          <Text style={layout.muted}>
            Each generation button sends one paid request. Review rates and set
            spending limits in your provider accounts. Video generation creates
            individual 9:16 shots, up to 15 seconds each.
          </Text>
        </View>
      </View>
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </Text>
      )}
      {!!message && <Notice>{message}</Notice>}
      <View style={layout.card}>
        <Text style={layout.heading}>02 / Shape your script</Text>
        <Text style={layout.eyebrow}>
          {draft.origin} · {review.duration}s · {review.words} words ·
          approximately {review.wpm} words/min
        </Text>
        <Field
          label="Content title"
          value={script.title}
          maxLength={120}
          editable={!editingDisabled}
          onChangeText={(title) => editScript({ ...script, title })}
        />
        <Text style={layout.muted}>
          Test one change at a time. Selecting a hook replaces the first beat’s
          narration.
        </Text>
        {script.hooks.map((hook, index) => (
          <View key={index} style={{ gap: 8 }}>
            <Field
              label={`Hook ${index + 1}`}
              value={hook}
              maxLength={200}
              editable={!editingDisabled}
              onChangeText={(text) =>
                editScript({
                  ...script,
                  hooks: script.hooks.map((old, i) =>
                    i === index ? text : old,
                  ),
                })
              }
            />
            <Button
              secondary
              disabled={editingDisabled}
              onPress={() =>
                editScript({
                  ...script,
                  beats: script.beats.map((beat, i) =>
                    i === 0 ? { ...beat, narration: hook } : beat,
                  ),
                })
              }
            >
              Use hook {index + 1}
            </Button>
          </View>
        ))}
      </View>
      {script.beats.map((beat, index) => (
        <BeatCard
          key={index}
          beat={beat}
          index={index}
          start={script.beats
            .slice(0, index)
            .reduce((sum, item) => sum + item.seconds, 0)}
          disabled={editingDisabled}
          canGenerate={approved && consent && Boolean(status?.videoReady)}
          onChange={(patch) =>
            editScript({
              ...script,
              beats: script.beats.map((old, i) =>
                i === index ? { ...old, ...patch } : old,
              ),
            })
          }
          onGenerate={() =>
            void run(async () =>
              remember(
                await api(connection, "/videos", jobSchema, {
                  id: Crypto.randomUUID(),
                  confirmed: true,
                  input: beat,
                }),
              ),
            )
          }
        />
      ))}
      <View style={layout.card}>
        <Text style={layout.heading}>03 / Review, approve & learn</Text>
        <Notice>
          These are planning heuristics, not a viral score. Read the script
          aloud and check the actual video for pacing, accurate speech, readable
          captions and a payoff that matches the hook.
        </Notice>
        {review.notes.map((note) => (
          <Text key={note} style={layout.text}>
            • {note}
          </Text>
        ))}
        {script.claimNotes.map((note, i) => (
          <Text key={i} style={layout.muted}>
            Review: {note}
          </Text>
        ))}
        <Field
          label="Post caption & hashtags"
          multiline
          value={script.caption}
          maxLength={2200}
          editable={!editingDisabled}
          onChangeText={(caption) => editScript({ ...script, caption })}
        />
        <Text style={layout.text}>Experiment: {script.experiment}</Text>
        <Text style={layout.muted}>
          Before approving: verify personal facts and claims, consent for
          recognizable people, music rights, and a clear takeaway. Keep captions
          clear of platform controls. Compare completion, early retention, saves
          and meaningful comments after posting.
        </Text>
        <View style={layout.row}>
          <Button
            secondary
            disabled={
              editingDisabled || !scriptSchema.safeParse(script).success
            }
            onPress={() => setApproved(!approved)}
          >
            {approved
              ? "✓ Script approved for video"
              : "I've reviewed the script — approve for video"}
          </Button>
          <Button
            disabled={editingDisabled || saving}
            onPress={() => void save()}
          >
            {saving ? "Saving…" : "Save social draft"}
          </Button>
          <Button secondary onPress={() => setShowExport(!showExport)}>
            {showExport ? "Hide export text" : "Show script & subtitle export"}
          </Button>
        </View>
        {showExport && (
          <>
            <Field
              label="Copy script and caption"
              multiline
              editable={false}
              value={
                script.beats.map((beat) => beat.narration).join("\n\n") +
                "\n\n" +
                script.caption
              }
            />
            <Field
              label="Copy SRT subtitles"
              multiline
              editable={false}
              value={subtitles(script)}
            />
            <Notice>
              SRT timings follow your planned beats. Retiming is needed if
              generated speech differs. Assemble downloaded shots and add these
              captions in your video editor; final reel assembly is not included
              yet.
            </Notice>
          </>
        )}
      </View>
      <GenerationHistory
        jobs={jobs}
        busy={editingDisabled}
        onRefresh={(job) =>
          void run(async () =>
            remember(await api(connection, `/jobs/${job.id}`, jobSchema)),
          )
        }
        onLoadScript={(job) =>
          void run(async () => {
            const next = scriptSchema.parse(job.result);
            setDraft({ ...draft, script: next, origin: "OpenAI script" });
            setApproved(false);
          })
        }
        onOpenVideo={(url) =>
          void run(async () => {
            await Linking.openURL(url);
          })
        }
      />
    </View>
  );
}
