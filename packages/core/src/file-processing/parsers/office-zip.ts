import { zipDirectory } from "../archives";

/**
 * Some Word packages write ZIP member names with Windows separators. Normalize
 * only when the main part uses that spelling. Change the same name in the
 * local and central headers without inflating parts or modifying the input.
 */
export function withWordZipPaths(bytes: Uint8Array): Uint8Array {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 4 || view.getUint32(0, true) !== 0x04034b50) return bytes;

  const names = new TextDecoder("latin1");
  const entries = [];
  let needsRepair = false;
  for (const entry of zipDirectory(bytes)) {
    const path = names.decode(entry.name);
    if (path === "word/document.xml") return bytes;
    if (path === "word\\document.xml") needsRepair = true;
    entries.push({ ...entry, path });
  }
  if (!needsRepair) return bytes;

  // APPNOTE 4.3.7 and 4.3.12. Both headers must agree before patching a name.
  const directoryStart = entries[0].name.byteOffset - bytes.byteOffset - 46;
  const seen = new Set<string>();
  const edits: { central: number; local: number; name: Uint8Array }[] = [];
  for (const { path, name, extra, flags, localOffset } of entries) {
    const normalized = path.replace(/\\/g, "/");
    if ((flags & 1) || seen.has(normalized)) return bytes;
    seen.add(normalized);
    if (normalized === path) continue;

    if (normalized.includes(":") || normalized.includes("\0") ||
      normalized.split("/").some((segment) => segment === "" || segment === "." || segment === "..")) return bytes;

    const local = localOffset + 30;
    // Extra fields can store alternate names. A ZIP64 offset falls outside
    // this ordinary local header layout.
    if (extra.length || local + name.length > directoryStart || view.getUint32(localOffset, true) !== 0x04034b50 ||
      view.getUint16(localOffset + 26, true) !== name.length || view.getUint16(localOffset + 28, true) !== 0 ||
      name.some((byte, index) => bytes[local + index] !== byte)) return bytes;

    edits.push({ central: name.byteOffset - bytes.byteOffset, local, name });
  }

  const copy = new Uint8Array(bytes);
  for (const { central, local, name } of edits) {
    for (let index = 0; index < name.length; index++) {
      if (name[index] === 0x5c) copy[central + index] = copy[local + index] = 0x2f;
    }
  }
  return copy;
}
