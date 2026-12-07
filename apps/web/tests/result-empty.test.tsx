import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ResultEmpty } from "~/components/app/result-empty";
import { emptyKindFor, emptyReasonSlug, unreadableGroups } from "~/components/app/empty-kind";
import { normalizeValue } from "~/lib/metrics";

/**
 * A drop of nothing but scanned documents combines zero files, so it lands on
 * the empty state rather than the result screen — and the offer to read them
 * used to live only on the result screen. Recognition was unreachable in the
 * one case it exists for. Both halves of the route are pinned here.
 */
it("offers a scan pass and choice of files when there is no text to bundle", async () => {
  const onRead = vi.fn(async () => 1);
  const onOfferRead = vi.fn();
  render(
    <ResultEmpty
      droppedFiles={["scan.pdf", "photo.png"]}
      kind="scanned"
      canReadScans
      onRead={onRead}
      onOfferRead={onOfferRead}
      onStartOver={vi.fn()}
    />,
  );
  screen.getByRole("button", { name: "Choose files or language" }).click();
  expect(onOfferRead).toHaveBeenCalledOnce();
  expect(onRead).not.toHaveBeenCalled();
  await act(async () => {
    screen.getByRole("button", { name: "Read scanned pages" }).click();
  });
  expect(onRead).toHaveBeenCalledOnce();
});

describe("the scanned rescue", () => {
  it("outranks every other reading of the drop", () => {
    expect(emptyKindFor(["scan.pdf"], 1)).toBe("scanned");
    // Even when the drop would otherwise read as images or an archive: those
    // are dead ends, and this one is not.
    expect(emptyKindFor(["page.png", "page2.png", "scan.pdf"], 1)).toBe("scanned");
    expect(emptyKindFor(["stuff.7z", "scan.pdf"], 1)).toBe("scanned");
  });

  it("leaves the other rescues alone when nothing can be recognised", () => {
    expect(emptyKindFor(["stuff.7z"], 0)).toBe("archive");
    expect(emptyKindFor(["a.png", "b.jpg"], 0)).toBe("image");
    expect(emptyKindFor(["mystery.bin"], 0)).toBe("other");
    expect(emptyKindFor([], 0)).toBe("other");
  });

  it("names a drop the walk turned away whole, instead of calling unread files binary", () => {
    // A dropped build tree or fonts folder is pruned at the door since
    // 2026-09-15, so nothing was read; "other" would say these look binary.
    expect(emptyKindFor([], 0, 0, 0, 3)).toBe("pruned");
    // With something read, the rescues judge what was read.
    expect(emptyKindFor(["stuff.7z"], 0, 0, 0, 3)).toBe("archive");
  });

  it("yields to nothing, but outranks the filters", () => {
    expect(emptyKindFor(["scan.pdf"], 1, 4)).toBe("scanned");
  });
});

/**
 * A drop of nothing but images. Not a dead end while the offer stands, and a
 * dead end the moment recognition has been over them and found nothing — which
 * is exactly when the old `image` copy becomes true (ADR-0017).
 */
describe("the image offer", () => {
  it("replaces the image dead end while the offer is untaken", () => {
    expect(emptyKindFor(["a.png", "b.jpg"], 0, 0, 2)).toBe("recognisable");
    // Spent: a pass looked and found nothing, so there is nothing left to offer.
    expect(emptyKindFor(["a.png", "b.jpg"], 0, 0, 0)).toBe("image");
  });

  it("yields to the rescues that are not about images", () => {
    expect(emptyKindFor(["scan.pdf", "a.png"], 1, 0, 1)).toBe("scanned");
    expect(emptyKindFor(["a.min.js", "a.png"], 0, 1, 1)).toBe("filtered");
  });

  it("opens the reading dialog rather than starting a pass on its own", async () => {
    const onOfferRead = vi.fn();
    render(
      <ResultEmpty
        droppedFiles={["shot.png"]}
        kind="recognisable"
        onStartOver={vi.fn()}
        onOfferRead={onOfferRead}
      />,
    );

    expect(screen.getByText("These are images")).toBeTruthy();
    await act(async () => {
      screen.getByRole("button", { name: /read them/i }).click();
    });
    expect(onOfferRead).toHaveBeenCalledTimes(1);
  });
});

/**
 * Recognition ran and read writing it was unsure of (Q134 O3). The text used
 * to be thrown away and the screen said "images, not text": a person who
 * pressed Read was never told it ran.
 */
describe("the guessed rescue", () => {
  const guess = {
    read: 4,
    guessed: 3,
    language: "English",
    sample: { name: "shot.png", text: "Setlings > Acconut" },
  };

  it("outranks the image dead end, and yields to every rescue that is not about images", () => {
    expect(emptyKindFor(["a.png", "b.png"], 0, 0, 0, 0, 0, 2)).toBe("guessed");
    expect(emptyKindFor(["a.png", "b.png"], 0, 0, 1, 0, 0, 1)).toBe("recognisable");
    expect(emptyKindFor(["scan.pdf", "a.png"], 1, 0, 0, 0, 0, 1)).toBe("scanned");
  });

  it("says recognition ran, shows what it read, and puts it in only when asked", async () => {
    const onIncludeGuesses = vi.fn();
    const onOfferRead = vi.fn();
    const onStartOver = vi.fn();
    render(
      <ResultEmpty
        droppedFiles={["shot.png"]}
        kind="guessed"
        guess={guess}
        onIncludeGuesses={onIncludeGuesses}
        onOfferRead={onOfferRead}
        onStartOver={onStartOver}
      />,
    );

    expect(screen.getByText(/Recognition ran on these 4 images in English. 3 of them had writing/)).toBeTruthy();
    expect(screen.getByText("What it read from shot.png")).toBeTruthy();
    // File content, so masked in Clarity like the bundle preview.
    expect(screen.getByText("Setlings > Acconut").getAttribute("data-clarity-mask")).toBe("True");
    // The screen changed under a closing dialog; the heading takes focus.
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: /not with confidence/i }));

    await act(async () => {
      screen.getByRole("button", { name: /include what it read/i }).click();
      screen.getByRole("button", { name: /another language/i }).click();
      screen.getByRole("button", { name: /start over/i }).click();
    });
    expect(onIncludeGuesses).toHaveBeenCalledTimes(1);
    expect(onOfferRead).toHaveBeenCalledTimes(1);
    expect(onStartOver).toHaveBeenCalledTimes(1);
  });

  it("speaks of one image in the singular", () => {
    render(
      <ResultEmpty
        droppedFiles={["shot.png"]}
        kind="guessed"
        guess={{ ...guess, read: 1, guessed: 1 }}
        onIncludeGuesses={vi.fn()}
        onStartOver={vi.fn()}
      />,
    );
    expect(screen.getByText(/Recognition ran on this image in English. It made out some writing/)).toBeTruthy();
  });

  it("tells the image dead end that recognition looked, and offers another language", () => {
    render(<ResultEmpty droppedFiles={["a.png"]} kind="image" imagesTried onOfferRead={vi.fn()} onStartOver={vi.fn()} />);
    expect(screen.getByText(/found no writing in them/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /another language/i })).toBeTruthy();
  });
});

/**
 * The drop that is not broken at all: readable files, every one of them eaten
 * by a pattern. Calling those binary was a lie, and Start over would have
 * dropped the same files into the same filters.
 */
describe("the filtered rescue", () => {
  it("outranks what the files look like, but only when a row can be re-included", () => {
    expect(emptyKindFor(["a.min.js", "b.png"], 0, 1)).toBe("filtered");
    expect(emptyKindFor(["a.png", "b.jpg"], 0, 0)).toBe("image");
  });

  it("leads with the drawer and keeps starting over underneath", async () => {
    const onAdjust = vi.fn();
    const onStartOver = vi.fn();
    render(
      <ResultEmpty
        droppedFiles={["bundle.min.js"]}
        kind="filtered"
        onStartOver={onStartOver}
        onAdjust={onAdjust}
      />,
    );

    await act(async () =>
      screen.getByRole("button", { name: /adjust what's included/i }).click(),
    );
    expect(onAdjust).toHaveBeenCalledOnce();
    await act(async () => screen.getByRole("button", { name: /start over/i }).click());
    expect(onStartOver).toHaveBeenCalledOnce();
  });

  // The default body names ignore patterns, .gitignore and the hidden/oversize
  // defaults. An include pattern excludes by not matching, so on that path every
  // one of those words is false, and the fix is the opposite gesture: widen a
  // list rather than remove a rule.
  it("names the include pattern instead of ignore rules when that is what did it", () => {
    const { rerender } = render(
      <ResultEmpty droppedFiles={["a.py"]} kind="filtered" onStartOver={() => {}} />,
    );
    expect(screen.getByText(/matched an ignore pattern/i)).toBeInTheDocument();

    rerender(
      <ResultEmpty droppedFiles={["a.py"]} kind="filtered" onStartOver={() => {}} byInclude />,
    );
    expect(screen.getByText(/an include pattern is on/i)).toBeInTheDocument();
    expect(screen.queryByText(/matched an ignore pattern/i)).not.toBeInTheDocument();
  });

  it("offers the drawer under the other rescues too", () => {
    render(
      <ResultEmpty
        droppedFiles={["a.png"]}
        kind="image"
        onStartOver={() => {}}
        onAdjust={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /adjust what's included/i })).toBeTruthy();
  });

  it("never offers a drawer with nothing in it", () => {
    render(<ResultEmpty droppedFiles={["a.png"]} kind="image" onStartOver={() => {}} />);
    expect(screen.queryByRole("button", { name: /adjust/i })).toBeNull();
  });

  it("reports the read already running, and offers the way out of it", async () => {
    const onStopReading = vi.fn();
    render(
      <ResultEmpty
        droppedFiles={["a.pdf", "b.pdf"]}
        kind="scanned"
        onStartOver={() => {}}
        isReading
        readProgress={{ done: 0, total: 2 }}
        onRead={vi.fn()}
        onStopReading={onStopReading}
      />,
    );

    // A running pass shows progress and can be stopped.
    expect(screen.queryByRole("button", { name: /read the rest/i })).toBeNull();
    expect(screen.getByText(/reading 1 of 2/i)).toBeTruthy();

    // Past the guard that drops a press meant for the button it replaced.
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(Date.now() + 1000);
      await act(async () => screen.getByRole("button", { name: /stop reading/i }).click());
    } finally {
      vi.useRealTimers();
    }
    expect(onStopReading).toHaveBeenCalledOnce();
  });

  it("offers the way back in after a stop", async () => {
    const onRead = vi.fn().mockResolvedValue(1);
    render(
      <ResultEmpty
        droppedFiles={["scan.pdf"]}
        kind="scanned"
        onStartOver={() => {}}
        stoppedReading
        onRead={onRead}
      />,
    );

    await act(async () => screen.getByRole("button", { name: /read the rest/i }).click());
    expect(onRead).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: /start over/i })).toBeTruthy();
  });

  it("shows why the reader could not start and keeps the retry available", () => {
    render(
      <ResultEmpty
        droppedFiles={["scan.pdf"]}
        kind="scanned"
        onStartOver={() => {}}
        canReadScans
        readOutcome="Couldn't get the reader. Check your connection, then read again."
        onRead={vi.fn()}
      />,
    );
    expect(screen.getByRole("status").textContent).toMatch(/check your connection/i);
    expect(screen.getByRole("button", { name: "Read scanned pages" })).toBeTruthy();
  });

  it("says so plainly when recognition found nothing either", () => {
    render(
      <ResultEmpty
        droppedFiles={["scan.pdf"]}
        kind="scanned"
        onStartOver={() => {}}
        onRead={vi.fn()}
      />,
    );
    expect(screen.getByText(/found no writing/i)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /read the rest/i })).toBeNull();
  });

  it("does not offer a read the flow cannot run", () => {
    render(<ResultEmpty droppedFiles={["a.png"]} kind="image" onStartOver={() => {}} />);
    expect(screen.queryByRole("button", { name: /read/i })).toBeNull();
  });
});

/**
 * The counter behind the screen. Every string here is produced somewhere else
 * (`use-filter-state`'s `excludeReason`, core's `validateFile`,
 * `use-file-ingestion`'s extract branch), so a rename over there lands as
 * `other` and this is what notices.
 */
describe("the empty-reason counter", () => {
  it("separates the three subtractions, which is the whole point of it", () => {
    expect(emptyReasonSlug("Outside include patterns")).toBe("include");
    expect(emptyReasonSlug("Matched ignore patterns")).toBe("ignore");
    expect(emptyReasonSlug("Matched .gitignore")).toBe("gitignore");
  });

  it("keeps the content refusals apart from the filters", () => {
    expect(emptyReasonSlug("Binary file")).toBe("binary");
    // A named binary keeps the same counter value as the generic one did.
    expect(emptyReasonSlug("Excel 97-2003 workbook. Save it as .xlsx and it will be read.", "binary")).toBe(
      "binary",
    );
    expect(emptyReasonSlug("Hidden file")).toBe("hidden");
    expect(emptyReasonSlug("No extractable text")).toBe("no-text");
    expect(emptyReasonSlug("Couldn't extract text")).toBe("extract-error");
    expect(emptyReasonSlug("Excluded manually")).toBe("manual");
  });

  it("counts an unknown reason instead of losing it", () => {
    expect(emptyReasonSlug(undefined)).toBe("other");
    expect(emptyReasonSlug("Something invented later")).toBe("other");
  });

  it("emits values the counter pipeline will actually accept", () => {
    // `normalizeValue` strips anything outside [a-z0-9._/+-] and drops a value
    // that ends up empty or over 32 chars, so a slug that fails it is a row
    // that never arrives.
    for (const reason of [
      "Outside include patterns",
      "Matched ignore patterns",
      "Matched .gitignore",
      "Excluded manually",
      "Hidden file",
      "Binary file",
      "No extractable text",
      "Couldn't extract text",
      undefined,
    ]) {
      const slug = emptyReasonSlug(reason);
      expect(normalizeValue(slug)).toBe(slug);
    }
  });
});

describe("the unreadable list", () => {
  it("groups each left-out file by why, in a fixed order, and skips what a filter left out", () => {
    const groups = unreadableGroups(
      {
        "a/report.pdf": { included: false, reason: "Password protected" },
        "a/broken.docx": { included: false, reason: "Couldn't extract text" },
        "a/blob": { included: false, reason: "Binary file", classification: "binary", controlShare: 0.314 },
        "a/main.o": { included: false, reason: "Compiled code or library", classification: "binary" },
        "a/notes.md": { included: false, reason: "Excluded by filter", classification: "text" },
        "a/ok.ts": { included: true },
      },
      [{ path: "a/gone.txt" }],
    );
    expect(groups.map((g) => g.code)).toEqual(["encrypted", "damaged", "compiled", "binary", "read-failed"]);
    expect(groups[1].files[0]).toEqual({ name: "broken.docx", why: "Damaged DOCX file. It would not open here or, most likely, anywhere." });
    expect(groups[3].files[0].why).toBe("Not text: 31% of its first 8 KB are control bytes no text file contains.");
  });

  it("leads with the PDF and keeps reading the text beside it", async () => {
    const onOfferRead = vi.fn();
    const onTaken = vi.fn();
    const build = vi.fn(async (onProgress: (done: number, total: number) => void) => {
      onProgress(2, 2);
      return { parts: [new Blob(["a"]), new Blob(["b"])], pages: 150, images: 150, skipped: ["x.heic"] };
    });
    URL.createObjectURL = vi.fn((b: Blob) => `blob:${b.size}-${Math.random()}`);
    URL.revokeObjectURL = vi.fn();
    render(
      <ResultEmpty
        droppedFiles={["1.png", "2.png"]}
        kind="recognisable"
        onStartOver={vi.fn()}
        onOfferRead={onOfferRead}
        pdf={{ build, fileName: (i, n) => `shots-part${i}of${n}.pdf`, onTaken }}
      />,
    );

    screen.getByRole("button", { name: /read the text instead/i }).click();
    expect(onOfferRead).toHaveBeenCalledTimes(1);
    await act(async () => {
      screen.getByRole("button", { name: /download as pdf/i }).click();
    });

    // Two parts are listed, not saved unasked, and the one left out is named.
    const first = screen.getByRole("link", { name: /part 1 of 2/i });
    expect(first.getAttribute("download")).toBe("shots-part1of2.pdf");
    expect(screen.getByText(/x\.heic/)).toBeTruthy();
    expect(screen.getByText(/within 100 pages/)).toBeTruthy();
    expect(onTaken).not.toHaveBeenCalled();
    first.addEventListener("click", (e) => e.preventDefault());
    first.click();
    screen.getByRole("link", { name: /part 2 of 2/i }).click();
    expect(onTaken).toHaveBeenCalledTimes(1);
  });
});
