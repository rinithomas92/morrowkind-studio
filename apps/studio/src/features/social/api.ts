import { z } from "zod";

export const statusSchema = z.object({
  scriptReady: z.boolean(),
  videoReady: z.boolean(),
  limits: z.object({ script: z.number(), video: z.number() }),
});
export const jobSchema = z.object({
  id: z.string(),
  kind: z.enum(["script", "video"]),
  state: z.enum(["submitting", "pending", "done", "failed", "unknown"]),
  result: z.unknown(),
  created: z.string(),
});
export type Job = z.infer<typeof jobSchema>;
export type Connection = { url: string; token: string };

export async function api<T>(
  connection: Connection,
  path: string,
  schema: z.ZodType<T>,
  payload?: unknown,
): Promise<T> {
  const url = new URL(connection.url);
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (url.protocol !== "https:" &&
      !(
        url.protocol === "http:" &&
        ["127.0.0.1", "localhost"].includes(url.hostname)
      ))
  )
    throw new Error("Use HTTPS or a loopback HTTP server address.");
  const response = await fetch(`${url.origin}${path}`, {
    method: payload ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${connection.token}`,
      "Content-Type": "application/json",
    },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(140000),
  });
  const data: unknown = await response.json();
  if (!response.ok) {
    const error = z.object({ error: z.string() }).safeParse(data);
    throw new Error(
      error.success ? error.data.error : "The server request failed.",
    );
  }
  return schema.parse(data);
}

export function videoUrl(job: Job): string | null {
  const data = z.object({ url: z.url() }).safeParse(job.result);
  return job.kind === "video" &&
    job.state === "done" &&
    data.success &&
    data.data.url.startsWith("https://")
    ? data.data.url
    : null;
}
