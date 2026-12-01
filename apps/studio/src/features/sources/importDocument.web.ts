import * as DocumentPicker from "expo-document-picker";
import { sourceSchema, type SourceDocument } from "../../domain/models";

export const supportsPdfImport = true;
const MAX_BYTES = 10 * 1024 * 1024;
export async function importDocument(
  id: string,
  onProgress: (message: string) => void,
): Promise<SourceDocument | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/pdf", "text/plain"],
    multiple: false,
    base64: false,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  const file = asset?.file;
  if (!file || !asset)
    throw new Error(
      "The document could not be opened. Please choose it again.",
    );
  if (!file.size || file.size > MAX_BYTES)
    throw new Error(
      "Choose a non-empty PDF or text file no larger than 10 MB.",
    );
  if (!/\.(pdf|txt)$/i.test(asset.name))
    throw new Error("Choose a PDF or plain-text (.txt) document.");
  onProgress("Reading the document on this device…");
  if (/\.txt$/i.test(asset.name)) {
    const text = await file.text();
    if (text.length > 20_000)
      throw new Error(
        "This text file is too long. Use an excerpt of up to 20,000 characters.",
      );
    return sourceSchema.parse({
      id,
      name: asset.name,
      kind: "text",
      pages: [{ number: 1, text, reviewed: false }],
    });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!new TextDecoder().decode(bytes.slice(0, 1024)).includes("%PDF-"))
    throw new Error("This file does not contain a valid PDF header.");
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({
    data: bytes,
    useWasm: false,
    cMapUrl: "/pdfjs/cmaps/",
    cMapPacked: true,
    standardFontDataUrl: "/pdfjs/standard_fonts/",
  });
  const timer = setTimeout(() => {
    void task.destroy();
  }, 30_000);
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 50)
      throw new Error(
        "The local preview supports up to 50 pages. Please split this PDF.",
      );
    const pages: SourceDocument["pages"] = [];
    let total = 0;
    for (let number = 1; number <= pdf.numPages; number++) {
      onProgress(`Extracting page ${number} of ${pdf.numPages}…`);
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) =>
          "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "",
        )
        .join("")
        .trim();
      total += text.length;
      if (text.length > 20_000 || total > 100_000)
        throw new Error(
          "This PDF contains too much text for a local draft. Import a shorter excerpt.",
        );
      pages.push({ number, text, reviewed: false });
      page.cleanup();
    }
    return sourceSchema.parse({ id, name: asset.name, kind: "pdf", pages });
  } catch (error) {
    if (error instanceof Error && error.name === "PasswordException")
      throw new Error(
        "This PDF is password protected. Export an unlocked copy and try again.",
      );
    if (error instanceof Error && /local|50 pages|too much/.test(error.message))
      throw error;
    throw new Error(
      "Extraction failed or timed out. Try a smaller, unlocked PDF, or paste corrected text. Scanned pages need OCR; it is not connected here.",
    );
  } finally {
    clearTimeout(timer);
    await task.destroy();
  }
}
