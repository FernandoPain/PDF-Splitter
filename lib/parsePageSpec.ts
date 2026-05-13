/**
 * Parse a human page spec into unique 1-based page numbers, sorted ascending.
 * Accepts: "1", "1,3,5", "2-5", "1, 3-5, 7" (spaces optional).
 */
export function parsePageSpec(
  input: string,
  pageCount: number,
): { ok: true; pages: number[] } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "Enter at least one page or range." };
  }
  if (pageCount < 1) {
    return { ok: false, error: "PDF has no pages." };
  }

  const parts = trimmed.split(",");
  const set = new Set<number>();

  for (const raw of parts) {
    const part = raw.trim();
    if (!part) {
      continue;
    }

    if (part.includes("-")) {
      const [a, b, ...rest] = part.split("-").map((s) => s.trim());
      if (rest.length > 0 || !a || !b) {
        return { ok: false, error: `Invalid range: "${part}"` };
      }
      const start = Number(a);
      const end = Number(b);
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        Number.isNaN(start) ||
        Number.isNaN(end)
      ) {
        return { ok: false, error: `Invalid range: "${part}" (use whole numbers).` };
      }
      if (start < 1 || end < 1) {
        return { ok: false, error: `Page numbers must be at least 1 in "${part}".` };
      }
      if (start > end) {
        return { ok: false, error: `Range must be low-to-high: "${part}".` };
      }
      for (let p = start; p <= end; p++) {
        set.add(p);
      }
    } else {
      const n = Number(part);
      if (!Number.isInteger(n) || Number.isNaN(n)) {
        return { ok: false, error: `Invalid page: "${part}"` };
      }
      if (n < 1) {
        return { ok: false, error: `Page numbers must be at least 1: ${n}` };
      }
      set.add(n);
    }
  }

  if (set.size === 0) {
    return { ok: false, error: "No pages parsed from that input." };
  }

  const pages = Array.from(set).sort((a, b) => a - b);
  const tooHigh = pages.find((p) => p > pageCount);
  if (tooHigh !== undefined) {
    return {
      ok: false,
      error: `Page ${tooHigh} is out of range (this PDF has ${pageCount} page${pageCount === 1 ? "" : "s"}).`,
    };
  }

  return { ok: true, pages };
}
