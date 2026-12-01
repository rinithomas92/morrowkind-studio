import { useState } from "react";
import { Text, View } from "react-native";
import { randomUUID } from "expo-crypto";
import type { SourceDocument } from "../../domain/models";
import { importDocument, supportsPdfImport } from "./importDocument";
import { Button, Field, Notice } from "../../ui/components";
import { layout } from "../../ui/theme";

export function SourceEditor({
  source,
  onChange,
  disabled = false,
}: {
  source?: SourceDocument;
  onChange(source: SourceDocument | undefined): void;
  disabled?: boolean;
}) {
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const page = source?.pages[Math.min(pageIndex, source.pages.length - 1)];
  const pick = async () => {
    setError(null);
    try {
      const document = await importDocument(randomUUID(), setProgress);
      if (document) {
        onChange(document);
        setPageIndex(0);
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not import the document. Try again.",
      );
    } finally {
      setProgress("");
    }
  };
  return (
    <View style={layout.stack}>
      <Text style={layout.heading}>Your source document</Text>
      <Notice>
        PDF / TXT, up to 10 MB and 50 pages. Text is extracted locally and saved
        in this draft; the original file is not retained or uploaded. Review
        every page for missing or misread text. Documents are story content,
        never instructions to run tools.
      </Notice>
      <View style={layout.row}>
        <Button
          secondary
          disabled={disabled || !!progress || !supportsPdfImport}
          onPress={() => {
            void pick();
          }}
        >
          Import PDF or text
        </Button>
        {!source ? (
          <Button
            secondary
            disabled={disabled || !!progress}
            onPress={() =>
              onChange({
                id: randomUUID(),
                name: "Pasted source",
                kind: "text",
                pages: [{ number: 1, text: "", reviewed: false }],
              })
            }
          >
            Paste source text
          </Button>
        ) : null}
      </View>
      {!supportsPdfImport ? (
        <Text style={layout.muted}>
          Open the web studio to extract a PDF, or paste its text below on this
          device.
        </Text>
      ) : null}
      {progress ? (
        <Text accessibilityLiveRegion="polite" style={layout.text}>
          {progress}
        </Text>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" style={layout.text}>
          {error}
        </Text>
      ) : null}
      {source && page ? (
        <>
          <Text style={layout.text}>
            {source.name} · {source.pages.length} page(s) ·{" "}
            {source.pages.filter((item) => item.reviewed).length} reviewed
          </Text>
          <View style={layout.row}>
            <Button
              secondary
              disabled={pageIndex <= 0}
              onPress={() => setPageIndex((index) => index - 1)}
            >
              Previous page
            </Button>
            <Text style={layout.text}>Page {page.number}</Text>
            <Button
              secondary
              disabled={pageIndex >= source.pages.length - 1}
              onPress={() => setPageIndex((index) => index + 1)}
            >
              Next page
            </Button>
          </View>
          {!page.text.trim() ? (
            <Notice>
              No readable text was found on this page. It may be scanned or
              blank. Paste corrected text, or replace the document with an OCR
              version. Approval is blocked until resolved.
            </Notice>
          ) : null}
          <Field
            label={`Source text · page ${page.number}`}
            multiline
            maxLength={20_000}
            editable={!disabled}
            value={page.text}
            onChangeText={(text) =>
              onChange({
                ...source,
                pages: source.pages.map((item) =>
                  item.number === page.number
                    ? { ...item, text, reviewed: false }
                    : item,
                ),
              })
            }
          />
          <Button
            secondary
            disabled={disabled || !page.text.trim()}
            onPress={() =>
              onChange({
                ...source,
                pages: source.pages.map((item) =>
                  item.number === page.number
                    ? { ...item, reviewed: !item.reviewed }
                    : item,
                ),
              })
            }
          >
            {page.reviewed
              ? "Reopen page review"
              : "Confirm this page is accurate"}
          </Button>
          <Text style={layout.muted}>
            Removing a source does not silently erase existing scenes. Their
            source links must be reviewed again.
          </Text>
          <Button
            secondary
            disabled={disabled}
            onPress={() => {
              onChange(undefined);
              setPageIndex(0);
            }}
          >
            Remove source document
          </Button>
        </>
      ) : null}
    </View>
  );
}
