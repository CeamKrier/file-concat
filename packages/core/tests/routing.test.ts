import { describe, expect, it } from "vitest";
import { gzipSync, strToU8, unzipSync, zipSync } from "fflate";
import { RECOGNISABLE_IMAGE_FORMATS } from "../src/file-processing/binary-signatures";
import { extractOfficeDocument } from "../src/file-processing/parsers/officeparser";
import { ROUTER_SNIFF_BYTES, routeBytes } from "../src/file-processing/routing";
import {
  makeTar,
  minimalDocx,
  minimalEpub,
  minimalOdt,
  plainZip,
  SHEET_MACRO_ENABLED,
  twoSheetXlsx,
} from "./fixtures/containers";

const utf8 = (s: string) => strToU8(s);

describe("routeBytes", () => {
  it("routes the OOXML family to the office parser", async () => {
    expect(await routeBytes(minimalDocx("hello"))).toEqual({
      kind: "extract",
      parserId: "office",
      format: "docx",
    });
  });

  it("finds an Office package behind a large ZIP member before and after an Office read", async () => {
    const docx = zipSync(
      { "docProps/thumbnail.jpeg": new Uint8Array(20_000), ...unzipSync(minimalDocx("large thumbnail")) },
      { level: 0 },
    );
    const route = () => routeBytes(docx.subarray(0, ROUTER_SNIFF_BYTES), () => docx);
    const expected = { kind: "extract", parserId: "office", format: "docx" };

    expect(await route()).toEqual(expected);
    expect((await extractOfficeDocument(minimalDocx("hello"), { format: "docx" })).text).toContain("hello");
    expect(await route()).toEqual(expected);
  });

  it("routes the macro-enabled and template variants to the office parser too", async () => {
    // The same package under another content type. Before the variants were
    // listed, an `.xlsm` fell through to the byte classifier and the ledger
    // called it an image.
    expect(await routeBytes(twoSheetXlsx(SHEET_MACRO_ENABLED))).toEqual({
      kind: "extract",
      parserId: "office",
      format: "xlsm",
    });
  });

  it("routes the 97-2003 Office container to the compound-file reader", async () => {
    // Excel/Word/PowerPoint 97-2003, Outlook .msg and a password-protected
    // OOXML file all start with the OLE2 signature, and only the directory
    // inside says which. The reader opens it; a build without one, or a
    // container holding something the reader does not read, answers
    // parser-unavailable and the ledger names the file from there.
    const cfb = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, ...Array(64).fill(0)]);
    expect(await routeBytes(cfb)).toEqual({ kind: "extract", parserId: "cfb", format: "cfb" });
  });

  it("routes OpenDocument to the office parser", async () => {
    expect(await routeBytes(minimalOdt())).toEqual({
      kind: "extract",
      parserId: "office",
      format: "odt",
    });
  });

  it("routes a PDF by its own bytes, with no filename involved", async () => {
    const pdf = utf8("%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n%%EOF\n");
    expect(await routeBytes(pdf)).toEqual({
      kind: "extract",
      parserId: "office",
      format: "pdf",
    });
  });

  it("routes RTF to extraction even though its bytes are legible ASCII", async () => {
    const rtf = utf8(`{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Times;}}\\f0 Hello.\\par}`);
    expect(await routeBytes(rtf)).toEqual({
      kind: "extract",
      parserId: "office",
      format: "rtf",
    });
  });

  it("routes EPUB to its own parser, which no platform registers yet", async () => {
    // Membership is a property of the format, not of the reader inventory
    // (ADR-0011): the route exists before any loader does, and a build without
    // one answers "couldn't extract" rather than reclassifying the file.
    expect(await routeBytes(minimalEpub())).toEqual({
      kind: "extract",
      parserId: "epub",
      format: "epub",
    });
  });

  it("routes Kindle books, old MOBI and KF8 alike, by the PalmDB header", async () => {
    // A PalmDB name, then `BOOKMOBI` as type and creator at byte 60.
    const mobi = new Uint8Array([...Array(60).fill(0), ...strToU8("BOOKMOBI"), ...Array(32).fill(0)]);
    expect(await routeBytes(mobi)).toEqual({ kind: "extract", parserId: "mobi", format: "mobi" });
  });

  it("tells a plain zip apart from the documents that share its signature", async () => {
    expect(await routeBytes(plainZip())).toEqual({ kind: "expand", archive: "zip" });
  });

  it("names an Office package file-type calls a zip by its part names", async () => {
    // A binary workbook's main content type has no `+xml`, so file-type answers
    // "zip" for every .xlsb (10 of 10 POI test files, 2026-10-05).
    const xlsb = zipSync({
      "[Content_Types].xml": utf8('<Types><Override ContentType="application/vnd.ms-excel.sheet.binary.macroEnabled.main"/></Types>'),
      "_rels/.rels": utf8("<Relationships/>"),
      "xl/workbook.bin": new Uint8Array(16),
    });
    expect(await routeBytes(xlsb)).toEqual({ kind: "extract", parserId: "office", format: "xlsb" });
    // Parts written before [Content_Types].xml, as a POI test workbook has them.
    const partsFirst = zipSync({
      "xl/workbook.xml": utf8("<workbook/>"),
      "xl/worksheets/sheet1.xml": utf8("<worksheet/>"),
      "[Content_Types].xml": utf8("<Types/>"),
    });
    expect(await routeBytes(partsFirst)).toEqual({ kind: "extract", parserId: "office", format: "xlsx" });
  });

  it("still unpacks a zip of a folder that happens to be called word", async () => {
    const folder = zipSync({ "word/notes.txt": utf8("plain notes\n"), "word/todo.md": utf8("- one\n") });
    expect(await routeBytes(folder)).toEqual({ kind: "expand", archive: "zip" });
  });

  it("routes a tar", async () => {
    expect(await routeBytes(makeTar({ "a.txt": "one" }))).toEqual({
      kind: "expand",
      archive: "tar",
    });
  });

  it("routes a pre-POSIX v7 tar, which carries no ustar magic", async () => {
    const v7 = makeTar({ "a.txt": "one" }, "");
    expect(await routeBytes(v7)).toEqual({ kind: "expand", archive: "tar" });
  });

  it("routes gzip without needing to know whether a tar is inside", async () => {
    expect(await routeBytes(gzipSync(utf8("plain text\n")))).toEqual({
      kind: "expand",
      archive: "gz",
    });
    expect(await routeBytes(gzipSync(makeTar({ "a.txt": "one" })))).toEqual({
      kind: "expand",
      archive: "gz",
    });
  });

  it("reports archives it cannot open rather than calling them opaque", async () => {
    const rar = new Uint8Array([0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00, ...Array(64).fill(0)]);
    expect(await routeBytes(rar)).toEqual({ kind: "expand", archive: "rar" });

    const sevenZip = new Uint8Array([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c, ...Array(64).fill(0)]);
    expect(await routeBytes(sevenZip)).toEqual({ kind: "expand", archive: "7z" });
  });

  it("settles known media containers without loading a parser, and names the format", async () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...Array(32).fill(7)]);
    // The name is what lets a caller offer recognition over the raster set
    // (ADR-0017) — and it comes from the bytes, so a `.dat` named PNG gets it too.
    expect(await routeBytes(png)).toEqual({ kind: "binary", format: "png" });
    expect(RECOGNISABLE_IMAGE_FORMATS.has("png")).toBe(true);
  });

  it("names the ISO base-media family too, and keeps it out of the recognisable set", async () => {
    const mp4 = new Uint8Array([
      0, 0, 0, 0x18, ...strToU8("ftypmp42"), ...Array(32).fill(0),
    ]);
    const route = await routeBytes(mp4);
    expect(route).toEqual({ kind: "binary", format: "iso-bmff" });
    expect(RECOGNISABLE_IMAGE_FORMATS.has("iso-bmff")).toBe(false);
    // The brand splits a phone photo off, so it is never offered as a video.
    const heic = new Uint8Array([0, 0, 0, 0x18, ...strToU8("ftypheic"), ...Array(32).fill(0)]);
    expect(await routeBytes(heic)).toEqual({ kind: "binary", format: "heif" });
  });

  it("names audio by its own header, and not a UTF-16 text file that opens on FF FE", async () => {
    const tagged = new Uint8Array([...strToU8("ID3"), 0x04, 0x00, ...Array(32).fill(0)]);
    expect(await routeBytes(tagged)).toEqual({ kind: "binary", format: "mp3" });
    expect(await routeBytes(new Uint8Array([0xff, 0xfb, 0x90, 0x64, ...Array(32).fill(0)]))).toEqual({ kind: "binary", format: "mp3" });
    expect(await routeBytes(new Uint8Array([...strToU8("fLaC"), 0x00, ...Array(32).fill(0)]))).toEqual({ kind: "binary", format: "flac" });
    expect(await routeBytes(new Uint8Array([...strToU8("OggS"), 0x00, 0x02, ...Array(32).fill(0)]))).toEqual({ kind: "binary", format: "ogg" });
    const utf16 = new Uint8Array([0xff, 0xfe, ...new Uint8Array(new Uint16Array([...("plain text\n")].map((c) => c.charCodeAt(0))).buffer)]);
    expect((await routeBytes(utf16)).kind).not.toBe("binary");
    expect(await routeBytes(utf8("ID3 tags hold the title of a song.\n"))).toMatchObject({ kind: "unknown" });
  });

  it("names Matroska and WebM, which share the EBML header", async () => {
    const mkv = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01, ...Array(32).fill(0)]);
    expect(await routeBytes(mkv)).toEqual({ kind: "binary", format: "matroska" });
  });

  it("abstains on plain source, leaving the byte classifier to decide", async () => {
    expect(await routeBytes(utf8(`import { a } from "./b";\n`))).toEqual({ kind: "unknown" });
    expect(await routeBytes(utf8("# Title\n\nSome prose.\n"))).toEqual({ kind: "unknown" });
    expect(await routeBytes(new Uint8Array(0))).toEqual({ kind: "unknown" });
  });

  it("abstains on XML and SVG rather than calling recognized-but-textual binary", async () => {
    const xml = utf8(`<?xml version="1.0"?><root><item>text</item></root>`);
    expect(await routeBytes(xml)).toMatchObject({ kind: "unknown" });

    const svg = utf8(`<svg xmlns="http://www.w3.org/2000/svg"><rect/></svg>`);
    expect(await routeBytes(svg)).toMatchObject({ kind: "unknown" });
  });

  it("routes a page a browser saved, and leaves HTML source alone", async () => {
    const chrome = utf8(
      '<!DOCTYPE html>\n<!-- saved from url=(0027)https://example.com/post/1 -->\n<html><head><title>Post</title></head><body><p>Text</p></body></html>',
    );
    expect(await routeBytes(chrome)).toEqual({ kind: "extract", parserId: "html", format: "html" });
    const singleFile = utf8(
      "<!DOCTYPE html> <html lang=en><!--\n Page saved with SingleFile \n url: https://example.com/a \n saved date: Mon Oct 05 2026\n--><head><title>A</title></head><body></body></html>",
    );
    expect(await routeBytes(singleFile)).toEqual({ kind: "extract", parserId: "html", format: "html" });

    const source = utf8('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"></head><body><div id="root"></div></body></html>');
    expect(await routeBytes(source)).toEqual({ kind: "unknown" });
    // The comment quoted in a page's text is not a saver's comment.
    const quoted = utf8("<html><head></head><body><pre>&lt;!-- x --&gt; <!-- saved from url=(0019)https://example.com --></pre></body></html>");
    expect(await routeBytes(quoted)).toEqual({ kind: "unknown" });
  });

  it("ignores the filename entirely — the same bytes always route the same way", async () => {
    const docx = minimalDocx("renamed");
    // The historical bug: this file named `.zip` used to be unpacked into
    // word/document.xml fragments instead of being read.
    expect(await routeBytes(docx)).toEqual({
      kind: "extract",
      parserId: "office",
      format: "docx",
    });
  });
});
