import { PdfSplitter } from "@/components/PdfSplitter";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col px-4 py-12 sm:px-6">
      <header className="mb-10">
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          PDF split
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">
          Upload a PDF, choose pages or ranges (for example{" "}
          <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-sm text-[var(--foreground)]">
            1,3,5-8
          </code>
          ), then download the new file. Everything runs in your browser — your file is not
          uploaded to a server.
        </p>
      </header>
      <PdfSplitter />
    </main>
  );
}
