import { PDFDocument } from "pdf-lib";

export async function splitPdfToBytes(
  fileBytes: ArrayBuffer,
  oneBasedPages: number[],
): Promise<Uint8Array> {
  const source = await PDFDocument.load(fileBytes);
  const out = await PDFDocument.create();

  const zeroBased = oneBasedPages.map((p) => p - 1);
  const copied = await out.copyPages(source, zeroBased);
  for (const page of copied) {
    out.addPage(page);
  }

  return out.save();
}
