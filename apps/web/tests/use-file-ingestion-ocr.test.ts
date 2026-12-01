import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_CONFIG } from "@fileconcat/core";

/**
 * Recognition, driven entirely through stubs.
 *
 * Routing, parsing and the recogniser itself are all replaced, because none of
 * them is what these tests are about: what is being pinned down is who owns a
 * document's standing after a pass, which is the part that decides whether a
 * second language can quietly delete the first one's text.
 */
/** Extension → the format the real router would report for an image's bytes. */
const IMAGE_FORMATS: Record<string, string> = { png: "png", jpg: "jpeg", webp: "webp" };
/** The same for videos, which carry a subtitle track or do not. */
const VIDEO_FORMATS: Record<string, string> = { mp4: "iso-bmff", mkv: "matroska", mp3: "mp3" };

vi.mock("~/lib/prepare-batch", () => ({
  prepareBatch: (incoming: { file: File; path?: string }[]) => ({
    files: incoming.map((item) => {
      const path = item.path ?? item.file.name;
      const extension = path.split(".").pop() ?? "";
      return {
        item,
        path,
        // Format off the extension. The real router reads bytes and never a
        // name; this stub only has to hand the hook the same shape, and the
        // format is what decides whether a document could be a scan — or, for
        // an image, whether recognition can be offered over it at all.
        route: IMAGE_FORMATS[extension] || VIDEO_FORMATS[extension]
          ? { kind: "binary", format: IMAGE_FORMATS[extension] || VIDEO_FORMATS[extension] }
          : { kind: "extract", parserId: "office", format: extension },
      };
    }),
    expandedCount: 0,
    unsupported: [],
    archiveReads: [],
  }),
}));

// Every document opens with no text, which is what a scan does.
/** file name -> the text of its subtitle track. Absent means it has none. */
const SUBTITLES = new Map<string, string>();

/** path -> what its reader gives, for a document that is not a whole scan. */
const EXTRACTS = new Map<string, { text: string; notes?: unknown[] }>();
/** path -> page number -> what drawing and reading that page gives. */
const PAGE_READS = new Map<string, Map<number, string>>();

vi.mock("~/lib/parsers", () => ({
  parsers: { extract: async (_id: string, bytes: Uint8Array) => EXTRACTS.get(new TextDecoder().decode(bytes)) ?? { text: "" } },
  SUBTITLE_TRACK_FORMATS: new Set(["iso-bmff", "matroska"]),
  readSubtitleTrack: async (file: File) => SUBTITLES.get(file.name) ?? "",
}));

/** path → language code → what recognition reads. Absent means unreadable. */
const READINGS = new Map<string, Record<string, string>>();
/** file name -> a reading under the confidence floor, which comes back as a guess. */
const GUESSES = new Map<string, string>();
/** Every (path, language) pair recognition was actually asked for. */
let attempts: { path: string; language: string }[] = [];
/** Fires as each document finishes, which is where a mid-pass stop can happen. */
let onDocumentRead: ((path: string) => void) | null = null;
/** Holds an image's reading until it resolves, so a test can look mid-pass. */
let imageGate: ((path: string) => Promise<void>) | null = null;
/** The same for a held scan's first pages. */
let pageGate: ((path: string) => Promise<void>) | null = null;

vi.mock("~/lib/ocr", () => ({
  SPEECH_FORMATS: new Set(["mp3", "iso-bmff", "matroska"]),
  prepareReader: async () => 0,
  releaseReader: async () => {},
  readFailure: () => "other",
  MAX_SPEECH_BYTES: 1024 ** 3,
  SpeechTooLongError: class extends Error {},
  // Keyed on the name, with the locale the dialog passed.
  readRecording: async (file: File, _format: string, language: { locale: string }) => {
    attempts.push({ path: file.name, language: language.locale });
    onDocumentRead?.(file.name);
    return { text: READINGS.get(file.name)?.[language.locale] ?? "", seen: false };
  },
  readWithOcr: async (bytes: Uint8Array, language: string, signal?: AbortSignal) => {
    const path = new TextDecoder().decode(bytes);
    attempts.push({ path, language });
    onDocumentRead?.(path);
    // The real reader throws out of the middle of a document when the signal
    // fires, which is the whole point of passing one: a stop no longer has to
    // wait for the page in hand.
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    return { text: READINGS.get(path)?.[language] ?? "" };
  },
  // Only the pages asked for, as the real one draws only those.
  readPdfPagesWithOcr: async (bytes: Uint8Array, pages: readonly number[]) => {
    const path = new TextDecoder().decode(bytes);
    await pageGate?.(path);
    return new Map([...(PAGE_READS.get(path) ?? new Map())].filter(([page]) => pages.includes(page)));
  },
  // An image's bytes are a real PNG header, so this one keys on the name.
  recogniseImageWithOcr: async (file: File, language: string) => {
    await imageGate?.(file.name);
    attempts.push({ path: file.name, language });
    onDocumentRead?.(file.name);
    const guess = GUESSES.get(file.name);
    if (guess) return { text: "", confidence: 31, guess };
    return { text: READINGS.get(file.name)?.[language] ?? "", confidence: 90 };
  },
}));

/** counter name → the rows it was last written with. Only non-empty writes. */
type Row = { n: number; b: number };
const TALLIES = new Map<string, Map<string, Row>>();
const AMOUNTS = new Map<string, number>();

vi.mock("~/lib/metrics", () => ({
  // Faithful enough to assert quantities on, which the old no-op stub was not.
  addToTally: (tally: Map<string, Row>, key: string, bytes = 0) => {
    const row = tally.get(key) ?? { n: 0, b: 0 };
    tally.set(key, { n: row.n + 1, b: row.b + bytes });
  },
  startRun: () => {},
  track: () => {},
  trackAmount: (name: string, { n }: { n: number }) => AMOUNTS.set(name, n),
  trackTally: (name: string, tally: Map<string, Row>) => {
    if (tally.size > 0) TALLIES.set(name, new Map(tally));
  },
}));

vi.mock("~/lib/clarity-tags", () => ({ tagDrop: () => {}, tagSource: () => {} }));

import { useFileIngestion } from "~/hooks/use-file-ingestion";

/** A file whose bytes are its own path, so the stubbed recogniser can key on it. */
function scan(path: string): { file: File; path: string } {
  return { file: new File([path], path.split("/").pop() ?? path), path };
}

/** A scan heavy enough to be past the auto-read weight cap on its own. Its
 * bytes are not its path, which is fine: nothing is ever meant to read it. */
function heavyScan(path: string): { file: File; path: string } {
  return { file: new File([new Uint8Array(9 * 1024 * 1024)], path), path };
}

/** An image, with bytes the core classifier really does call binary — the stub
 * router says `binary`, but `validateFile` is the genuine article here. */
function image(path: string): { file: File; path: string } {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...Array(64).fill(7)]);
  return { file: new File([png], path.split("/").pop() ?? path), path };
}

const originalLanguages = Object.getOwnPropertyDescriptor(navigator, "languages");

beforeEach(() => {
  imageGate = null;
  pageGate = null;
  READINGS.clear();
  GUESSES.clear();
  EXTRACTS.clear();
  PAGE_READS.clear();
  SUBTITLES.clear();
  TALLIES.clear();
  AMOUNTS.clear();
  attempts = [];
  onDocumentRead = null;
  Object.defineProperty(navigator, "languages", { value: ["en-US"], configurable: true });
});

afterEach(() => {
  if (originalLanguages) Object.defineProperty(navigator, "languages", originalLanguages);
});

describe("recognition over a drop", () => {
  it("reads scans in the browser's language as the last stage of the drop", async () => {
    Object.defineProperty(navigator, "languages", { value: ["tr-TR"], configurable: true });
    READINGS.set("a.pdf", { tur: "Merve Çakır" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([scan("a.pdf")]);
    });

    expect(attempts).toEqual([{ path: "a.pdf", language: "tur" }]);
    // Flagged, so the bundle can say the characters are a guess (ADR-0017).
    expect(result.current.entries).toEqual([
      { path: "a.pdf", content: "Merve Çakır", recognised: true },
    ]);
    expect(result.current.readLanguage?.code).toBe("tur");
    // Recovered is derived from the two lists, so it can never drift from them.
    expect(result.current.recoveredDocuments).toBe(1);
    expect(result.current.unreadDocuments).toHaveLength(0);
    // Kept whole, recovered or not: a re-read has to be able to go back over a
    // document the first pass "succeeded" on.
    expect(result.current.scannedDocuments.map((d) => d.path)).toEqual(["a.pdf"]);
  });

  it("marks only the documents recognition actually opened", async () => {
    // Neither reads, so both end up unread — but only one was ever tried, and
    // the difference is "the page is blank" versus "we never looked".
    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([scan("a.pdf")]);
    });

    expect(result.current.validations["a.pdf"].recognitionTried).toBe(true);
    expect(result.current.unreadDocuments.map((d) => d.path)).toEqual(["a.pdf"]);
  });
});

describe("a document read in part", () => {
  it("keeps unread scan pages available until recognition can finish the PDF", async () => {
    EXTRACTS.set("scan.pdf", {
      text: "",
      notes: [{ kind: "pages-scanned", count: 2, pages: [1, 2] }],
    });
    PAGE_READS.set("scan.pdf", new Map([[1, "first page"]]));
    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([scan("scan.pdf")]);
    });

    expect(result.current.entries[0]?.content).toBe("# Page 1\nfirst page\n\n# Page 2");
    expect(result.current.validations["scan.pdf"].notes).toEqual([
      { kind: "pages-scanned", pages: [2] },
    ]);
    expect(result.current.unreadDocuments[0]?.pages).toEqual([2]);
    expect(TALLIES.get("ocr_recovered")).toBeUndefined();

    await act(async () => {
      await result.current.readUnreadDocuments();
    });
    expect(result.current.unreadDocuments[0]?.pages).toEqual([2]);

    PAGE_READS.set(
      "scan.pdf",
      new Map([
        [1, "do not replace"],
        [2, "second page"],
      ]),
    );
    await act(async () => {
      await result.current.readSelected(["scan.pdf"], "en-US", "continue");
    });
    expect(result.current.entries[0]?.content).toContain("first page");
    expect(result.current.entries[0]?.content).toContain("# Page 2\nsecond page");
    expect(result.current.entries[0]?.content).not.toContain("do not replace");
    expect(result.current.validations["scan.pdf"].notes).toBeUndefined();
    expect(result.current.unreadDocuments).toHaveLength(0);
    expect(TALLIES.get("ocr_recovered")?.get("pdf")?.n).toBe(1);

    PAGE_READS.set("scan.pdf", new Map([[2, "second page, reread"]]));
    await act(async () => {
      await result.current.readSelected(["scan.pdf"], "de-DE");
    });
    expect(result.current.unreadDocuments[0]?.pages).toEqual([1]);
    expect(result.current.validations["scan.pdf"].notes).toEqual([
      { kind: "pages-scanned", pages: [1] },
    ]);
  });

  it("keeps naming the scanned pages recognition could not read, and what it cannot touch", async () => {
    EXTRACTS.set("p.pdf", {
      text: "# Page 1\nhello\n\n# Page 2\n\n# Page 3",
      notes: [
        { kind: "pages-scanned", count: 2, pages: [2, 3] },
        { kind: "hidden-left-out", count: 1 },
      ],
    });
    PAGE_READS.set("p.pdf", new Map([[2, "two"]]));

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([scan("p.pdf")]);
    });

    expect(result.current.validations["p.pdf"].notes).toEqual([
      { kind: "pages-scanned", pages: [3] },
      { kind: "hidden-left-out", count: 1 },
    ]);
  });
});

describe("a drop too big to read unasked", () => {
  it("hands back the bundle and offers the pass instead of starting it", async () => {
    for (const path of ["a.pdf", "b.pdf", "c.pdf", "d.pdf"]) {
      READINGS.set(path, { eng: `text of ${path}` });
    }

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch(["a.pdf", "b.pdf", "c.pdf", "d.pdf"].map(scan));
    });

    // Four documents is one past the cap, so nothing was opened and the drop is
    // over. Before this the pass ran to the end whatever the size, and a bundle
    // that already existed waited behind it.
    expect(attempts).toEqual([]);
    expect(result.current.isReading).toBe(false);
    // Untried, not failed: the offer downstream is keyed off the per-document
    // record, which is the only thing that still tells the two apart after an
    // append.
    expect(result.current.unreadDocuments).toHaveLength(4);
    expect(result.current.validations["a.pdf"].recognitionTried).toBeUndefined();
    expect(TALLIES.get("ocr_deferred")?.get("pdf")?.n).toBe(4);
    // Not a dead end: "never tried" has to still be readable on request, and
    // asking is not capped.
    await act(async () => {
      await result.current.readUnreadDocuments();
    });
    expect(attempts).toHaveLength(4);
    expect(result.current.recoveredDocuments).toBe(4);
  });

  it("counts weight as well as documents, so one heavy scan defers too", async () => {
    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([heavyScan("big.pdf")]);
    });

    // Well inside the count cap and well past the weight one. A couple of heavy
    // scans take as long as a long list of light ones, so a count-only cap
    // would let exactly the worst case through.
    expect(attempts).toEqual([]);
    expect(result.current.unreadDocuments.map((d) => d.path)).toEqual(["big.pdf"]);
    expect(result.current.validations["big.pdf"].recognitionTried).toBeUndefined();
  });
});

describe("the first pages of a held scan (Q112 O1)", () => {
  const TEN = Array.from({ length: 10 }, (_, i) => i + 1);
  // Four whole scans of ten pages: one past the count cap, so the pass is held.
  const drop = () => {
    for (const path of ["a.pdf", "b.pdf", "c.pdf", "d.pdf"]) {
      EXTRACTS.set(path, { text: "", notes: [{ kind: "pages-scanned", count: 10, pages: TEN }] });
    }
    return ["a.pdf", "b.pdf", "c.pdf", "d.pdf"].map(scan);
  };

  it("reads them behind the result and offers the rest by page", async () => {
    PAGE_READS.set("a.pdf", new Map(TEN.map((page) => [page, `a${page}`])));
    PAGE_READS.set("b.pdf", new Map([[1, "b cover"]]));

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch(drop());
    });
    await waitFor(() => expect(result.current.isReading).toBe(false));

    // Six pages in all, three from each of the first two; the whole-document
    // reader was never started.
    expect(attempts).toEqual([]);
    const a = result.current.entries.find((e) => e.path === "a.pdf")?.content ?? "";
    expect(a.startsWith("# Page 1\na1\n\n# Page 2\na2\n\n# Page 3\na3\n\n# Page 4")).toBe(true);
    expect(a).not.toContain("a4");
    expect(result.current.validations["a.pdf"].included).toBe(true);
    expect(result.current.validations["a.pdf"].notes).toEqual([
      { kind: "pages-scanned", count: 7, pages: [4, 5, 6, 7, 8, 9, 10] },
    ]);
    expect(result.current.validations["b.pdf"].notes?.[0]).toMatchObject({ count: 9 });
    // Still on offer, untried, with the rest named; the two the budget did not
    // reach are exactly as the caps left them.
    const unread = new Map(result.current.unreadDocuments.map((d) => [d.path, d]));
    expect(unread.get("a.pdf")).toMatchObject({ previewed: true, pages: [4, 5, 6, 7, 8, 9, 10] });
    expect(unread.get("c.pdf")?.previewed).toBeUndefined();
    expect(unread.get("c.pdf")?.pages).toEqual(TEN);
    expect(result.current.validations["a.pdf"].recognitionTried).toBeUndefined();
    expect(TALLIES.get("ocr_previewed")?.get("pdf")?.n).toBe(2);
    expect(TALLIES.get("ocr_recovered")).toBeUndefined();
    expect(TALLIES.get("ocr_deferred")?.get("pdf")?.n).toBe(4);
    // Every held document is accounted for: two read, two past the budget.
    expect(TALLIES.get("ocr_preview_skipped")).toEqual(new Map([["budget", { n: 2, b: 10 }]]));
    expect(AMOUNTS.get("ocr_preview_ms")).toBeGreaterThanOrEqual(0);
    expect(AMOUNTS.has("ocr_ms")).toBe(false);
  });

  it("reads the rest into the same document when asked", async () => {
    PAGE_READS.set("a.pdf", new Map(TEN.map((page) => [page, `a${page}`])));

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch(drop());
    });
    await waitFor(() => expect(result.current.isReading).toBe(false));
    await act(async () => {
      await result.current.readUnreadDocuments();
    });

    const a = result.current.entries.filter((e) => e.path === "a.pdf");
    expect(a).toHaveLength(1);
    expect(a[0].content).toContain("# Page 1\na1");
    expect(a[0].content).toContain("# Page 10\na10");
    expect(result.current.unreadDocuments.some((d) => d.path === "a.pdf")).toBe(false);
    expect(result.current.validations["a.pdf"].notes ?? []).toEqual([]);
  });

  it("names what refused a scan it could not read, never its message", async () => {
    // pdf.js rejects a file it cannot parse with a named exception; a and b are
    // the two the preview budget reaches, c and d are left to the pass.
    const refused = Object.assign(new Error("Invalid PDF structure. /home/someone/x.pdf"), {
      name: "InvalidPDFException",
    });
    pageGate = async () => {
      throw refused;
    };

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch(drop());
    });
    await waitFor(() => expect(result.current.isReading).toBe(false));
    expect(TALLIES.get("ocr_failed_kind")).toEqual(new Map([["preview/invalidpdfexception", { n: 2, b: 10 }]]));

    await act(async () => {
      await result.current.readUnreadDocuments();
    });
    expect(TALLIES.get("ocr_failed_kind")).toEqual(new Map([["read/invalidpdfexception", { n: 4, b: 20 }]]));
  });

  /** Holds every first-page read until `open()` is called. */
  const gate = () => {
    let open = () => {};
    const shut = new Promise<void>((resolve) => (open = resolve));
    pageGate = () => shut;
    return () => act(async () => open());
  };

  it("shows the result before the first pages land, then adds each one", async () => {
    PAGE_READS.set("a.pdf", new Map(TEN.map((page) => [page, `a${page}`])));
    const open = gate();

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch(drop());
    });

    expect(result.current.entries.some((e) => e.path === "a.pdf")).toBe(false);
    expect(result.current.isPreviewing).toBe(true);
    expect(result.current.pendingReads).toContain("a.pdf");
    expect(result.current.readProgress).toMatchObject({ done: 0, total: 2 });

    await open();
    await waitFor(() => expect(result.current.isReading).toBe(false));
    expect(result.current.entries.find((e) => e.path === "a.pdf")?.content).toContain("a1");
    expect(result.current.isPreviewing).toBe(false);
    expect(result.current.pendingReads).toEqual([]);
  });

  it("writes nothing once Start over took the pass away", async () => {
    PAGE_READS.set("a.pdf", new Map(TEN.map((page) => [page, `a${page}`])));
    const open = gate();

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch(drop());
    });
    act(() => result.current.reset());
    await open();

    expect(result.current.entries).toEqual([]);
    expect(result.current.unreadDocuments).toEqual([]);
    expect(result.current.stoppedReading).toBe(false);
    expect(result.current.isReading).toBe(false);
    expect(AMOUNTS.has("ocr_preview_ms")).toBe(false);
    expect(TALLIES.has("ocr_previewed")).toBe(false);
  });

  it("never puts a scan back after Keep only pruned it", async () => {
    PAGE_READS.set("a.pdf", new Map(TEN.map((page) => [page, `a${page}`])));
    const open = gate();

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch(drop());
    });
    act(() => result.current.keepOnly(["c.pdf"]));
    await open();

    expect(result.current.entries.some((e) => e.path === "a.pdf")).toBe(false);
    expect(result.current.validations["a.pdf"]).toBeUndefined();
    expect(result.current.stoppedReading).toBe(false);
    expect(result.current.isReading).toBe(false);
  });
});

describe("images", () => {
  it("puts each reading in the bundle as it lands and names what is still pending", async () => {
    READINGS.set("one.png", { eng: "TOTAL 42.00 paid in full" });
    READINGS.set("two.png", { eng: "INVOICE 2026-10 overdue" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([image("one.png"), image("two.png")]);
    });

    let release = () => {};
    imageGate = async (path) => {
      if (path === "two.png") await new Promise<void>((resolve) => (release = resolve));
    };
    let pass: Promise<number> = Promise.resolve(0);
    await act(async () => {
      pass = result.current.readSelected(["one.png", "two.png"], "en");
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // Q7 O2: the first reading is already in the bundle a Copy would take, and
    // the second is named as pending, not as unreadable.
    expect(result.current.isReading).toBe(true);
    expect(result.current.entries.find((e) => e.path === "one.png")?.content).toBe("TOTAL 42.00 paid in full");
    expect(result.current.pendingReads).toEqual(["two.png"]);

    await act(async () => {
      release();
      await pass;
    });
    expect(result.current.pendingReads).toEqual([]);
    expect(result.current.lastPass).toEqual({ read: 2, total: 2, failure: null });
  });

  it("offers them without reading them", async () => {
    READINGS.set("shot.png", { eng: "TOTAL 42.00" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([image("shot.png")]);
    });

    // The whole of ADR-0017: an image is a candidate, and nothing happens until
    // someone asks. A reading was available and was deliberately not taken.
    expect(attempts).toEqual([]);
    expect(result.current.scannedDocuments.map((d) => d.path)).toEqual(["shot.png"]);
    expect(result.current.unreadDocuments.map((d) => d.path)).toEqual(["shot.png"]);
    expect(result.current.validations["shot.png"].recognitionTried).toBeUndefined();
  });

  it("reads the document in a mixed drop and leaves the images alone", async () => {
    READINGS.set("a.pdf", { eng: "Statement" });
    READINGS.set("one.png", { eng: "ignored" });
    READINGS.set("two.webp", { eng: "ignored" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([scan("a.pdf"), image("one.png"), image("two.webp")]);
    });

    // A document earned its pass by failing extraction first; the images did not.
    expect(attempts).toEqual([{ path: "a.pdf", language: "eng" }]);
    expect(result.current.entries.find((e) => e.path === "a.pdf")?.content).toBe("Statement");
    expect(result.current.unreadDocuments.map((d) => d.path)).toEqual(["one.png", "two.webp"]);
  });

  it("puts a chosen image's reading into the bundle, marked as a guess", async () => {
    READINGS.set("receipt.png", { deu: "SUMME 42,00" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([image("receipt.png"), image("logo.png")]);
    });
    await act(async () => {
      await result.current.readSelected(["receipt.png"], "de");
    });

    expect(attempts).toEqual([{ path: "receipt.png", language: "deu" }]);
    expect(result.current.entries.find((e) => e.path === "receipt.png")).toEqual({
      path: "receipt.png",
      content: "SUMME 42,00",
      recognised: true,
    });
    // Recognition turns a Binary file into a Text file for this Run, or the
    // curation lock (ADR-0009) would keep it out of the bundle it just joined.
    expect(result.current.validations["receipt.png"].classification).toBe("text");
    // The one nobody chose is untouched, still on offer.
    expect(result.current.unreadDocuments.map((d) => d.path)).toEqual(["logo.png"]);
    expect(result.current.validations["logo.png"].recognitionTried).toBeUndefined();
  });

  it("counts the offer and the take separately, which is the whole measurement", async () => {
    READINGS.set("receipt.png", { eng: "SUMME 42,00" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([image("receipt.png"), image("logo.png")]);
    });

    // Offered at ingest, whether or not anyone ever presses anything. Without
    // this, "never pressed" and "pressed, found nothing" are the same number.
    expect(TALLIES.get("ocr_offered")?.get("png")?.n).toBe(2);
    expect(TALLIES.get("ocr_read")).toBeUndefined();

    await act(async () => {
      await result.current.readSelected(["receipt.png", "logo.png"], "en");
    });

    // Both were opened; only one cleared the floor, and the confidence band is
    // recorded for both — the rejections are what say whether the floor is right.
    expect(TALLIES.get("ocr_read")?.get("png")?.n).toBe(2);
    expect(TALLIES.get("ocr_conf")?.get("90")?.n).toBe(2);
    expect(TALLIES.get("ocr_recovered")?.get("png")?.n).toBe(1);
  });
});

describe("a reading under the confidence floor (Q134 O3)", () => {
  it("keeps it out of the bundle, held as a guess on the image", async () => {
    GUESSES.set("shot.png", "Setlings > Acconut");

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([image("shot.png")]);
    });
    await act(async () => {
      await result.current.readSelected(["shot.png"], "en");
    });

    expect(result.current.entries).toEqual([]);
    expect(result.current.validations["shot.png"]).toMatchObject({
      included: false,
      recognitionTried: true,
      guess: { text: "Setlings > Acconut", confidence: 31 },
    });
  });

  it("puts it in only when asked, as recognised text the Files pane can take out", async () => {
    GUESSES.set("shot.png", "Setlings > Acconut");
    READINGS.set("clear.png", { eng: "TOTAL 42.00" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([image("shot.png"), image("clear.png")]);
    });
    await act(async () => {
      await result.current.readSelected(["shot.png", "clear.png"], "en");
    });
    act(() => result.current.includeGuesses());

    expect(result.current.entries.find((e) => e.path === "shot.png")).toEqual({
      path: "shot.png",
      content: "Setlings > Acconut",
      recognised: true,
    });
    // An ordinary included text file now, with no guess left to offer.
    expect(result.current.validations["shot.png"]).toMatchObject({ included: true, classification: "text" });
    expect(result.current.validations["shot.png"].guess).toBeUndefined();
    expect(result.current.unreadDocuments).toEqual([]);
    // Only the count leaves the browser, and only the guessed one is counted.
    expect(AMOUNTS.get("ocr_guess_included")).toBe(1);
  });

  it("leaves no guess behind once a second language reads it clearly", async () => {
    GUESSES.set("shot.png", "Setlings > Acconut");

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([image("shot.png")]);
    });
    await act(async () => {
      await result.current.readSelected(["shot.png"], "en");
    });
    GUESSES.clear();
    READINGS.set("shot.png", { deu: "Einstellungen > Konto" });
    await act(async () => {
      await result.current.readSelected(["shot.png"], "de");
    });

    expect(result.current.validations["shot.png"].guess).toBeUndefined();
    expect(result.current.entries.find((e) => e.path === "shot.png")?.content).toBe("Einstellungen > Konto");
  });
});

describe("videos", () => {
  it("reads a subtitle track as the transcript, and leaves a video without one binary", async () => {
    SUBTITLES.set("talk.mkv", "Welcome to the talk.");

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([image("talk.mkv"), image("clip.mp4")]);
    });

    // The video without a track stays in the tree, locked and empty, as before.
    expect(result.current.entries).toEqual([
      { path: "talk.mkv", content: "Welcome to the talk." },
      { path: "clip.mp4", content: "" },
    ]);
    expect(result.current.validations["talk.mkv"].extracted).toBe(true);
    expect(result.current.validations["clip.mp4"].classification).toBe("binary");
    expect(TALLIES.get("extract_reader")?.get("mkv/subtitle-track")?.n).toBe(1);
  });
});

describe("speech", () => {
  it("offers audio and a video without a subtitle track, and transcribes only what is chosen", async () => {
    READINGS.set("clip.mp4", { tr: "[0:00] Merhaba" });
    READINGS.set("a.pdf", { eng: "Statement" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([image("clip.mp4"), image("memo.mp3"), scan("a.pdf")]);
    });

    // Never started for you, unlike the scan beside them.
    expect(attempts).toEqual([{ path: "a.pdf", language: "eng" }]);
    expect(result.current.unreadDocuments.map((d) => d.path)).toEqual(["clip.mp4", "memo.mp3"]);
    expect(TALLIES.get("asr_offered")?.get("iso-bmff")?.n).toBe(1);
    expect(TALLIES.get("asr_offered")?.get("mp3")?.n).toBe(1);

    // "Read the rest" stays a recognition pass: the speech model is a download
    // only the dialog names before it is spent.
    attempts = [];
    await act(async () => {
      await result.current.readUnreadDocuments();
    });
    expect(attempts).toEqual([]);

    await act(async () => {
      await result.current.readSelected(["clip.mp4", "memo.mp3"], "tr");
    });
    expect(attempts).toEqual([
      { path: "clip.mp4", language: "tr" },
      { path: "memo.mp3", language: "tr" },
    ]);
    expect(result.current.entries.find((e) => e.path === "clip.mp4")?.content).toBe("[0:00] Merhaba");
    // A transcript is not text extracted from a document.
    expect(result.current.validations["clip.mp4"].extracted).toBeUndefined();
    expect(result.current.validations["memo.mp3"].reason).toBe("No speech found");
    expect(TALLIES.get("asr_read")?.get("iso-bmff")?.n).toBe(1);
    expect(TALLIES.get("ocr_read")).toBeUndefined();
  });
});

describe("a document that cannot hold a scan", () => {
  it("leaves an empty spreadsheet out of recognition entirely", async () => {
    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([scan("ledger.xlsx")]);
    });

    // A workbook with no cells is empty, not a picture of a page. Recognition
    // there costs a 5 MB language download to read nothing, and standing in the
    // scanned list makes the empty screen say the cells are pictures.
    expect(attempts).toEqual([]);
    expect(result.current.scannedDocuments).toHaveLength(0);
    expect(result.current.unreadDocuments).toHaveLength(0);
    // Still reported, never silently dropped.
    expect(result.current.validations["ledger.xlsx"].included).toBe(false);
  });
});

describe("a scoped re-read", () => {
  it("leaves documents outside the scope exactly as they were", async () => {
    READINGS.set("en.pdf", { eng: "Statement page 1" });
    READINGS.set("ar.pdf", { ara: "بيان" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([scan("en.pdf"), scan("ar.pdf")]);
    });
    // First pass: English reads, Arabic does not.
    expect(result.current.entries.map((e) => e.path)).toEqual(["en.pdf"]);
    expect(result.current.unreadDocuments.map((d) => d.path)).toEqual(["ar.pdf"]);

    attempts = [];
    await act(async () => {
      await result.current.readSelected(["ar.pdf"], "ar");
    });

    // Only the chosen document is re-read: the whole point of the scope is that
    // a mixed-language drop costs one pass per language, not one per file.
    expect(attempts).toEqual([{ path: "ar.pdf", language: "ara" }]);
    // And the English reading survives a pass it was not part of. Replacing the
    // unread list instead of merging it is what used to lose this.
    expect(result.current.entries.map((e) => e.path).sort()).toEqual(["ar.pdf", "en.pdf"]);
    expect(result.current.entries.find((e) => e.path === "en.pdf")?.content).toBe(
      "Statement page 1",
    );
    expect(result.current.unreadDocuments).toHaveLength(0);
    expect(result.current.recoveredDocuments).toBe(2);
    // Each document remembers the language it was actually read in. The last
    // pass's language describes one of these two, so a summary that named it
    // for both would be telling the user something untrue about the other.
    expect(result.current.readLanguage?.code).toBe("ara");
    expect(result.current.readLanguages["en.pdf"].code).toBe("eng");
    expect(result.current.readLanguages["ar.pdf"].code).toBe("ara");
  });

  it("takes a document back out when the new language reads it worse", async () => {
    READINGS.set("tr.pdf", { eng: "Merve Gakir" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([scan("tr.pdf")]);
    });
    expect(result.current.entries).toHaveLength(1);

    await act(async () => {
      await result.current.readSelected(["tr.pdf"], "tr");
    });

    // Turkish reads nothing here, so the English text does not linger: a pass is
    // authoritative for what it was given, or a second language would leave the
    // first one's output behind under a label claiming otherwise.
    expect(result.current.entries).toHaveLength(0);
    expect(result.current.unreadDocuments.map((d) => d.path)).toEqual(["tr.pdf"]);
    expect(result.current.recoveredDocuments).toBe(0);
  });

  it("ignores paths that were never scanned in this Run", async () => {
    READINGS.set("a.pdf", { eng: "text" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([scan("a.pdf")]);
    });

    attempts = [];
    await act(async () => {
      await result.current.readSelected(["nowhere.pdf"], "de");
    });

    expect(attempts).toEqual([]);
    expect(result.current.entries.map((e) => e.path)).toEqual(["a.pdf"]);
  });
});

describe("stopping a pass", () => {
  it("keeps the untouched tail's earlier text instead of failing it", async () => {
    READINGS.set("a.pdf", { eng: "first", deu: "erste" });
    READINGS.set("b.pdf", { eng: "second" });
    READINGS.set("c.pdf", { eng: "third" });

    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([scan("a.pdf"), scan("b.pdf"), scan("c.pdf")]);
    });
    expect(result.current.entries).toHaveLength(3);

    // Re-read all three as German, stopping the moment the first one lands.
    // The stop now aborts the reader as well as the loop, so a is interrupted
    // and b and c are never opened.
    attempts = [];
    await act(async () => {
      onDocumentRead = (path) => {
        if (path === "a.pdf") result.current.stopReading();
      };
      await result.current.readSelected(["a.pdf", "b.pdf", "c.pdf"], "de");
    });

    expect(result.current.stoppedReading).toBe(true);
    expect(attempts).toEqual([{ path: "a.pdf", language: "deu" }]);
    // All three keep their English text: b and c because the pass never
    // reached them, a because the pass was pulled out of it. That is the trade
    // the abort buys, and it is the right way round — on a real scan the
    // document in hand is minutes of work, so "finish this one first" is the
    // expensive answer and the reading it would have produced is the cheap
    // thing to lose. Treating any of the three as failed is what used to throw
    // away good readings on one press of Stop, and German reads none of them.
    expect(result.current.entries.find((e) => e.path === "a.pdf")?.content).toBe("first");
    expect(result.current.entries.find((e) => e.path === "b.pdf")?.content).toBe("second");
    expect(result.current.entries.find((e) => e.path === "c.pdf")?.content).toBe("third");
    expect(result.current.unreadDocuments).toHaveLength(0);
    expect(result.current.recoveredDocuments).toBe(3);
  });

  it("calls a transcript cut short by Stop a stopped pass", async () => {
    // The real speech reader returns what it heard so far, marked where it
    // ends, instead of throwing, so nothing in the loop sees the stop.
    READINGS.set("talk.mp3", { "en-US": "[0:00] Hello [stopped at 4:52]" });
    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      await result.current.ingestBatch([image("talk.mp3")]);
    });

    await act(async () => {
      onDocumentRead = (path) => {
        if (path === "talk.mp3") result.current.stopReading();
      };
      await result.current.readSelected(["talk.mp3"], "en-US");
    });

    expect(result.current.stoppedReading).toBe(true);
    expect(result.current.entries.find((e) => e.path === "talk.mp3")?.content).toContain("[stopped at 4:52]");
  });

  it("leaves the interrupted document untried rather than failed", async () => {
    const { result } = renderHook(() => useFileIngestion(DEFAULT_CONFIG));
    await act(async () => {
      // Deferred, so nothing has been over these when the pass below starts.
      await result.current.ingestBatch(["a.pdf", "b.pdf", "c.pdf", "d.pdf"].map(scan));
    });

    attempts = [];
    await act(async () => {
      // Stopping now aborts the reader inside the document it is holding, so
      // that document throws instead of returning.
      onDocumentRead = (path) => {
        if (path === "a.pdf") result.current.stopReading();
      };
      await result.current.readUnreadDocuments();
    });

    expect(result.current.stoppedReading).toBe(true);
    expect(attempts).toEqual([{ path: "a.pdf", language: "eng" }]);
    // An abort is an interruption, not a verdict. Recording it as one would
    // put "Couldn't be read" on a document nothing ever finished looking at,
    // and take the offer to try again away with it.
    expect(result.current.validations["a.pdf"].recognitionTried).toBeUndefined();
    expect(result.current.validations["a.pdf"].reason).toBe("No extractable text");
    expect(result.current.unreadDocuments.map((d) => d.path)).toEqual([
      "a.pdf",
      "b.pdf",
      "c.pdf",
      "d.pdf",
    ]);
  });
});
