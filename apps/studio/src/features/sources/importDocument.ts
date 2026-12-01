import type { SourceDocument } from "../../domain/models";

export const supportsPdfImport = false;
export async function importDocument(
  _id: string,
  _onProgress: (message: string) => void,
): Promise<SourceDocument | null> {
  throw new Error(
    "PDF extraction is available in the web studio. On this device, paste the source text with its page number.",
  );
}
