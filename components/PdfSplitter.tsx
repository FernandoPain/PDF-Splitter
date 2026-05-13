"use client";

import { useCallback, useMemo, useState } from "react";
import { parsePageSpec } from "@/lib/parsePageSpec";
import { splitPdfToBytes } from "@/lib/splitPdf";

function baseName(name: string): string {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(0, i) : name;
}

export function PdfSplitter() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [pageSpec, setPageSpec] = useState("1");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPdf = useCallback(async (f: File) => {
    setError(null);
    setFile(f);
    const ab = await f.arrayBuffer();
    setBytes(ab);
    const { PDFDocument } = await import("pdf-lib");
    const doc = await PDFDocument.load(ab);
    setPageCount(doc.getPageCount());
  }, []);

  const onFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) {
        setFile(null);
        setBytes(null);
        setPageCount(null);
        return;
      }
      if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
        setError("Please choose a PDF file.");
        setFile(null);
        setBytes(null);
        setPageCount(null);
        return;
      }
      await loadPdf(f);
    },
    [loadPdf],
  );

  const validation = useMemo(() => {
    if (pageCount == null) {
      return null;
    }
    return parsePageSpec(pageSpec, pageCount);
  }, [pageSpec, pageCount]);

  const canDownload =
    bytes &&
    pageCount != null &&
    validation?.ok === true &&
    validation.pages.length > 0 &&
    !busy;

  const onDownload = useCallback(async () => {
    if (!bytes || !file || pageCount == null) {
      return;
    }
    const parsed = parsePageSpec(pageSpec, pageCount);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const outBytes = await splitPdfToBytes(bytes, parsed.pages);
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const suffix =
        parsed.pages.length === pageCount && parsed.pages.every((p, i) => p === i + 1)
          ? ""
          : `-pages-${parsed.pages.join("-")}`;
      const name = `${baseName(file.name)}${suffix}.pdf`;
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.rel = "noopener";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not build PDF.");
    } finally {
      setBusy(false);
    }
  }, [bytes, file, pageCount, pageSpec]);

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-5 shadow-lg shadow-black/20 backdrop-blur-sm sm:p-6">
        <label className="block text-sm font-medium text-[var(--foreground)]">
          PDF file
        </label>
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={onFileChange}
          className="mt-3 block w-full cursor-pointer text-sm text-[var(--muted)] file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[var(--accent)] file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-white hover:file:bg-[var(--accent-muted)]"
        />
        {file && pageCount != null && (
          <p className="mt-3 text-sm text-[var(--muted)]">
            <span className="text-[var(--foreground)]">{file.name}</span>
            {" · "}
            {pageCount} page{pageCount === 1 ? "" : "s"}
          </p>
        )}
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-5 shadow-lg shadow-black/20 backdrop-blur-sm sm:p-6">
        <label htmlFor="page-spec" className="block text-sm font-medium text-[var(--foreground)]">
          Pages to include
        </label>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Comma-separated numbers and ranges (1-based), e.g.{" "}
          <span className="font-mono text-[var(--foreground)]">1, 4-6, 9</span>
        </p>
        <input
          id="page-spec"
          type="text"
          value={pageSpec}
          onChange={(e) => {
            setPageSpec(e.target.value);
            setError(null);
          }}
          disabled={pageCount == null}
          placeholder={pageCount == null ? "Upload a PDF first" : "e.g. 1-3, 5, 8"}
          className="mt-3 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 disabled:cursor-not-allowed disabled:opacity-50"
        />
        {validation && !validation.ok && (
          <p className="mt-2 text-sm text-[var(--danger)]" role="alert">
            {validation.error}
          </p>
        )}
        {validation && validation.ok && pageCount != null && (
          <p className="mt-2 text-sm text-[var(--muted)]">
            {validation.pages.length} page{validation.pages.length === 1 ? "" : "s"} selected:
            <span className="ml-1 font-mono text-[var(--foreground)]">
              {validation.pages.join(", ")}
            </span>
          </p>
        )}
      </section>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onDownload}
          disabled={!canDownload}
          className="inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-muted)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? "Preparing…" : "Download split PDF"}
        </button>
        {file && (
          <button
            type="button"
            onClick={() => {
              setFile(null);
              setBytes(null);
              setPageCount(null);
              setPageSpec("1");
              setError(null);
            }}
            className="text-sm text-[var(--muted)] underline-offset-4 hover:text-[var(--foreground)] hover:underline"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
