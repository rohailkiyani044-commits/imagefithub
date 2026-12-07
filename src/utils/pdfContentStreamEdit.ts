import type { PDFDocument, PDFPage } from 'pdf-lib';
import type {
  ExistingTextEditAnnotation,
  PdfFontResourceDetail,
} from './pdfEditorTypes';
import { hasAllSupportedStreamGlyphs } from './pdfEditorTypes';

function escapePdfLiteralString(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
}

function unescapePdfLiteral(raw: string): string {
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    const next = raw[++i];
    if (next === undefined) break;
    if (next === 'n') out += '\n';
    else if (next === 'r') out += '\r';
    else if (next === 't') out += '\t';
    else if (next === 'b') out += '\b';
    else if (next === 'f') out += '\f';
    else if (next === '(' || next === ')' || next === '\\') out += next;
    else if (/[0-7]/.test(next)) {
      let oct = next;
      if (i + 1 < raw.length && /[0-7]/.test(raw[i + 1])) oct += raw[++i];
      if (i + 1 < raw.length && /[0-7]/.test(raw[i + 1])) oct += raw[++i];
      out += String.fromCharCode(Number.parseInt(oct, 8));
    } else {
      out += next;
    }
  }
  return out;
}

function decodeHexSingleByte(hexRaw: string): string | null {
  const clean = hexRaw.replace(/\s+/g, '');
  if (clean.length < 2 || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    return null;
  }
  if (clean.length >= 4) {
    let zeroEven = 0;
    const pairs = clean.length / 2;
    for (let k = 0; k < clean.length; k += 4) {
      if (clean.slice(k, k + 2) === '00') zeroEven++;
    }
    if (zeroEven >= Math.max(2, Math.floor(pairs / 2))) {
      return null;
    }
  }
  let out = '';
  for (let i = 0; i < clean.length; i += 2) {
    const code = Number.parseInt(clean.slice(i, i + 2), 16);
    if (code === 0) return null;
    out += String.fromCharCode(code);
  }
  return out;
}

interface TextStateSnapshot {
  fontResName: string;
  charSpacing: number;
  wordSpacing: number;
  horizScale: number;
  renderingMode: number;
}

interface LiteralMatch {
  start: number;
  end: number;
  decodedText: string;
  isArray: boolean;
  state: TextStateSnapshot;
}

function findTextOperatorMatches(
  streamText: string,
  allowHexSingleByte: boolean
): LiteralMatch[] {
  const matches: LiteralMatch[] = [];
  let i = 0;
  const len = streamText.length;

  const stateStack: TextStateSnapshot[] = [];
  let curState: TextStateSnapshot = {
    fontResName: '',
    charSpacing: 0,
    wordSpacing: 0,
    horizScale: 100,
    renderingMode: 0,
  };
  const recentTokens: string[] = [];
  const pushToken = (tok: string) => {
    recentTokens.push(tok);
    if (recentTokens.length > 6) recentTokens.shift();
  };

  const readLiteral = (startIdx: number): { text: string; nextIdx: number } | null => {
    if (streamText[startIdx] !== '(') return null;
    let depth = 1;
    let p = startIdx + 1;
    let raw = '';
    while (p < len && depth > 0) {
      const ch = streamText[p];
      if (ch === '\\') {
        raw += ch;
        if (p + 1 < len) {
          raw += streamText[p + 1];
          p += 2;
          continue;
        }
      } else if (ch === '(') {
        depth++;
        raw += ch;
      } else if (ch === ')') {
        depth--;
        if (depth === 0) {
          return { text: unescapePdfLiteral(raw), nextIdx: p + 1 };
        }
        raw += ch;
      } else {
        raw += ch;
      }
      p++;
    }
    return null;
  };

  const readHex = (startIdx: number): { text: string; nextIdx: number } | null => {
    if (!allowHexSingleByte || streamText[startIdx] !== '<' || streamText[startIdx + 1] === '<') {
      return null;
    }
    const endIdx = streamText.indexOf('>', startIdx + 1);
    if (endIdx === -1) return null;
    const decoded = decodeHexSingleByte(streamText.slice(startIdx + 1, endIdx));
    if (decoded === null) return null;
    return { text: decoded, nextIdx: endIdx + 1 };
  };

  while (i < len) {
    const ch = streamText[i];

    // Skip PDF comments
    if (ch === '%') {
      const nl = streamText.indexOf('\n', i);
      i = nl === -1 ? len : nl + 1;
      continue;
    }

    if (ch === '(') {
      const lit = readLiteral(i);
      if (lit) {
        let j = lit.nextIdx;
        while (j < len && /\s/.test(streamText[j])) j++;
        if (
          streamText.startsWith('Tj', j) &&
          (j + 2 >= len || /\s|[^A-Za-z0-9]/.test(streamText[j + 2]))
        ) {
          matches.push({
            start: i,
            end: j + 2,
            decodedText: lit.text,
            isArray: false,
            state: { ...curState },
          });
          i = j + 2;
          recentTokens.length = 0;
          continue;
        }
        i = lit.nextIdx;
        continue;
      }
    } else if (ch === '<' && streamText[i + 1] !== '<') {
      const hex = readHex(i);
      if (hex) {
        let j = hex.nextIdx;
        while (j < len && /\s/.test(streamText[j])) j++;
        if (
          streamText.startsWith('Tj', j) &&
          (j + 2 >= len || /\s|[^A-Za-z0-9]/.test(streamText[j + 2]))
        ) {
          matches.push({
            start: i,
            end: j + 2,
            decodedText: hex.text,
            isArray: false,
            state: { ...curState },
          });
          i = j + 2;
          recentTokens.length = 0;
          continue;
        }
        i = hex.nextIdx;
        continue;
      }
    } else if (ch === '[') {
      let j = i + 1;
      let combined = '';
      let valid = true;
      let sawLit = false;
      while (j < len && streamText[j] !== ']') {
        const c = streamText[j];
        if (c === '(') {
          const lit = readLiteral(j);
          if (!lit) {
            valid = false;
            break;
          }
          combined += lit.text;
          sawLit = true;
          j = lit.nextIdx;
        } else if (c === '<') {
          const hex = readHex(j);
          if (!hex) {
            valid = false;
            break;
          }
          combined += hex.text;
          sawLit = true;
          j = hex.nextIdx;
        } else if (/\s|[-+0-9.]/.test(c)) {
          const numMatch = streamText.slice(j).match(/^-?\d+(?:\.\d+)?/);
          if (numMatch) {
            const val = Number(numMatch[0]);
            if (val <= -140) combined += ' ';
            j += numMatch[0].length;
          } else {
            j++;
          }
        } else {
          j++;
        }
      }
      if (valid && sawLit && streamText[j] === ']') {
        let k = j + 1;
        while (k < len && /\s/.test(streamText[k])) k++;
        if (
          streamText.startsWith('TJ', k) &&
          (k + 2 >= len || /\s|[^A-Za-z0-9]/.test(streamText[k + 2]))
        ) {
          matches.push({
            start: i,
            end: k + 2,
            decodedText: combined.replace(/\s+/g, ' ').trim(),
            isArray: true,
            state: { ...curState },
          });
          i = k + 2;
          recentTokens.length = 0;
          continue;
        }
      }
    } else if (!/\s/.test(ch)) {
      const tokenMatch = streamText.slice(i).match(/^[^\s()<>[\]{}/%]+|^\/[^\s()<>[\]{}/%]+/);
      if (tokenMatch) {
        const tok = tokenMatch[0];
        if (tok === 'q') {
          stateStack.push({ ...curState });
        } else if (tok === 'Q') {
          const popped = stateStack.pop();
          if (popped) curState = popped;
        } else if (tok === 'Tf' && recentTokens.length >= 2) {
          const resTok = recentTokens[recentTokens.length - 2];
          if (resTok.startsWith('/')) {
            curState.fontResName = resTok.slice(1);
          }
        } else if (tok === 'Tc' && recentTokens.length >= 1) {
          const val = Number(recentTokens[recentTokens.length - 1]);
          if (Number.isFinite(val)) curState.charSpacing = val;
        } else if (tok === 'Tw' && recentTokens.length >= 1) {
          const val = Number(recentTokens[recentTokens.length - 1]);
          if (Number.isFinite(val)) curState.wordSpacing = val;
        } else if (tok === 'Tz' && recentTokens.length >= 1) {
          const val = Number(recentTokens[recentTokens.length - 1]);
          if (Number.isFinite(val) && val > 0) curState.horizScale = val;
        } else if (tok === 'Tr' && recentTokens.length >= 1) {
          const val = Number(recentTokens[recentTokens.length - 1]);
          if (Number.isFinite(val)) curState.renderingMode = val;
        } else {
          pushToken(tok);
        }
        i += tok.length;
        continue;
      }
    }
    i++;
  }

  return matches;
}

interface InternalFontDetail extends PdfFontResourceDetail {
  hasCustomDifferences: boolean;
}

async function getDecodedPageStreamTexts(
  pdfDoc: PDFDocument,
  page: PDFPage
): Promise<{
  entries: Array<{ streamRefOrIndex: number; ref: unknown; text: string }>;
  fontDetails: Record<string, InternalFontDetail>;
  usesStandardOrSingleByteFontsOnly: boolean;
  baseFonts: string[];
}> {
  const { PDFArray, PDFName, PDFNumber, PDFRawStream, decodePDFRawStream } =
    await import('pdf-lib');

  let usesStandardOrSingleByteFontsOnly = true;
  const baseFonts: string[] = [];
  const fontDetails: Record<string, InternalFontDetail> = {};

  try {
    const resources = page.node.Resources();
    const fontDict = resources?.lookup(PDFName.of('Font'));
    if (fontDict && 'entries' in fontDict && typeof fontDict.entries === 'function') {
      for (const [keyObj, val] of fontDict.entries()) {
        const resName = String(keyObj).replace(/^\//, '');
        const resolved = pdfDoc.context.lookup(val);
        if (resolved && 'get' in resolved && typeof resolved.get === 'function') {
          const subtype = resolved.get(PDFName.of('Subtype'));
          const encoding = resolved.get(PDFName.of('Encoding'));
          const baseFont = resolved.get(PDFName.of('BaseFont'));
          const subtypeStr = subtype ? String(subtype).replace(/^\//, '') : 'Unknown';
          let encStr = encoding ? String(encoding).replace(/^\//, '') : '';
          let hasCustomDifferences = false;

          const resolvedEnc = encoding ? pdfDoc.context.lookup(encoding) : null;
          if (resolvedEnc && 'get' in resolvedEnc && typeof resolvedEnc.get === 'function') {
            const baseEnc = resolvedEnc.get(PDFName.of('BaseEncoding'));
            encStr = baseEnc ? String(baseEnc).replace(/^\//, '') : 'Custom';
            const diffs = resolvedEnc.get(PDFName.of('Differences'));
            if (diffs) hasCustomDifferences = true;
          }

          const baseStr = baseFont ? String(baseFont).replace(/^\//, '') : '';
          if (baseStr) baseFonts.push(baseStr);

          const isSubset = /^[A-Z]{6}\+/.test(baseStr);
          const isCID =
            subtypeStr.includes('Type0') ||
            encStr.includes('Identity-H') ||
            encStr.includes('Identity-V');

          if (isCID || (isSubset && hasCustomDifferences)) {
            usesStandardOrSingleByteFontsOnly = false;
          }

          // Extract single-byte font widths & descriptor metadata
          const firstCharObj = resolved.get(PDFName.of('FirstChar'));
          const lastCharObj = resolved.get(PDFName.of('LastChar'));
          const firstChar =
            firstCharObj instanceof PDFNumber ? firstCharObj.asNumber() : 0;
          const lastChar =
            lastCharObj instanceof PDFNumber ? lastCharObj.asNumber() : 255;

          let widths: number[] | undefined;
          const widthsRef = resolved.get(PDFName.of('Widths'));
          const widthsArr = widthsRef ? pdfDoc.context.lookup(widthsRef) : null;
          if (widthsArr instanceof PDFArray) {
            widths = [];
            for (let wi = 0; wi < widthsArr.size(); wi++) {
              const wn = widthsArr.get(wi);
              widths.push(wn instanceof PDFNumber ? wn.asNumber() : 0);
            }
          }

          let fontWeight = /bold|black|heavy/i.test(baseStr)
            ? 700
            : /semibold|demi|medium/i.test(baseStr)
              ? 600
              : 400;
          let italicAngle = /italic|oblique/i.test(baseStr) ? -12 : 0;
          let missingWidth = 500;

          const fdRef = resolved.get(PDFName.of('FontDescriptor'));
          const fd = fdRef ? pdfDoc.context.lookup(fdRef) : null;
          if (fd && 'get' in fd && typeof fd.get === 'function') {
            const fwObj = fd.get(PDFName.of('FontWeight'));
            const iaObj = fd.get(PDFName.of('ItalicAngle'));
            const mwObj = fd.get(PDFName.of('MissingWidth'));
            if (fwObj instanceof PDFNumber && fwObj.asNumber() > 0) {
              fontWeight = fwObj.asNumber();
            }
            if (iaObj instanceof PDFNumber && iaObj.asNumber() !== 0) {
              italicAngle = iaObj.asNumber();
            }
            if (mwObj instanceof PDFNumber && mwObj.asNumber() > 0) {
              missingWidth = mwObj.asNumber();
            }
          }

          // For subset single-byte WinAnsi fonts, record which glyph char codes exist
          let supportedCharCodes: number[] | undefined;
          if (!isCID && isSubset && widths && widths.length > 0 && !hasCustomDifferences) {
            supportedCharCodes = [];
            for (let wi = 0; wi < widths.length; wi++) {
              if (widths[wi] > 0) {
                supportedCharCodes.push(firstChar + wi);
              }
            }
          }

          fontDetails[resName] = {
            resourceName: resName,
            baseFont: baseStr || resName,
            subtype: subtypeStr,
            encoding: encStr || (isCID ? 'Identity-H' : 'WinAnsiEncoding'),
            isSubset,
            isCID,
            hasCustomDifferences,
            fontWeight,
            italicAngle,
            firstChar,
            lastChar,
            missingWidth,
            widths,
            supportedCharCodes,
          };
        }
      }
    }
  } catch {
    usesStandardOrSingleByteFontsOnly = false;
  }

  const contents = page.node.Contents();
  if (!contents) {
    return {
      entries: [],
      fontDetails,
      usesStandardOrSingleByteFontsOnly,
      baseFonts,
    };
  }

  const refsOrStreams: Array<{ ref: unknown; stream: unknown }> = [];
  const rawContents = page.node.get(PDFName.of('Contents'));

  if (contents instanceof PDFArray) {
    for (let idx = 0; idx < contents.size(); idx++) {
      const itemRef = contents.get(idx);
      const item = pdfDoc.context.lookup(itemRef);
      if (item instanceof PDFRawStream) {
        refsOrStreams.push({ ref: itemRef, stream: item });
      }
    }
  } else if (contents instanceof PDFRawStream) {
    refsOrStreams.push({ ref: rawContents, stream: contents });
  }

  const entries: Array<{ streamRefOrIndex: number; ref: unknown; text: string }> = [];
  const decoder = new TextDecoder('latin1');

  for (let i = 0; i < refsOrStreams.length; i++) {
    const { ref, stream } = refsOrStreams[i];
    if (stream instanceof PDFRawStream) {
      try {
        const decodedBytes = decodePDFRawStream(stream).decode();
        entries.push({
          streamRefOrIndex: i,
          ref,
          text: decoder.decode(decodedBytes),
        });
      } catch {
        // Ignore undecodable content streams safely
      }
    }
  }

  return {
    entries,
    fontDetails,
    usesStandardOrSingleByteFontsOnly,
    baseFonts,
  };
}

export interface StreamTextBlockMeta {
  fontDetail?: PdfFontResourceDetail;
  charSpacing: number;
  wordSpacing: number;
  horizScale: number;
  renderingMode: number;
  streamEditable: boolean;
}

export interface PageStreamInspection {
  editableStrings: Set<string>;
  streamMetaByText: Map<string, StreamTextBlockMeta>;
  fontDetails: Record<string, PdfFontResourceDetail>;
  baseFonts: string[];
  hasSubsetFonts: boolean;
}

export async function inspectSourcePageStream(
  sourceBytes: Uint8Array,
  sourcePageIndex: number
): Promise<PageStreamInspection> {
  const editableStrings = new Set<string>();
  const streamMetaByText = new Map<string, StreamTextBlockMeta>();

  if (sourcePageIndex < 0) {
    return {
      editableStrings,
      streamMetaByText,
      fontDetails: {},
      baseFonts: [],
      hasSubsetFonts: false,
    };
  }

  try {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: false });
    const page = doc.getPages()[sourcePageIndex];
    if (!page) {
      return {
        editableStrings,
        streamMetaByText,
        fontDetails: {},
        baseFonts: [],
        hasSubsetFonts: false,
      };
    }

    const { entries, fontDetails, baseFonts } = await getDecodedPageStreamTexts(doc, page);
    const hasSubsetFonts = Object.values(fontDetails).some((f) => f.isSubset || f.isCID);

    const counts = new Map<string, number>();
    const firstMatchByNorm = new Map<string, LiteralMatch>();

    for (const entry of entries) {
      const matches = findTextOperatorMatches(entry.text, true);
      for (const m of matches) {
        const norm = m.decodedText.replace(/\s+/g, ' ').trim();
        if (norm) {
          counts.set(norm, (counts.get(norm) ?? 0) + 1);
          if (!firstMatchByNorm.has(norm)) {
            firstMatchByNorm.set(norm, m);
          }
        }
      }
    }

    for (const [norm, count] of counts.entries()) {
      const m = firstMatchByNorm.get(norm);
      if (!m) continue;
      const fd = m.state.fontResName ? fontDetails[m.state.fontResName] : undefined;
      const canUseStreamFont =
        !fd || (!fd.isCID && !fd.hasCustomDifferences && (!fd.isSubset || (fd.supportedCharCodes?.length ?? 0) > 0));
      const isUniqueWinAnsi =
        count === 1 && canUseStreamFont && hasAllSupportedStreamGlyphs(norm, fd?.supportedCharCodes);

      if (isUniqueWinAnsi) {
        editableStrings.add(norm);
      }

      streamMetaByText.set(norm, {
        fontDetail: fd,
        charSpacing: m.state.charSpacing,
        wordSpacing: m.state.wordSpacing,
        horizScale: m.state.horizScale,
        renderingMode: m.state.renderingMode,
        streamEditable: isUniqueWinAnsi,
      });
    }

    return {
      editableStrings,
      streamMetaByText,
      fontDetails,
      baseFonts,
      hasSubsetFonts,
    };
  } catch {
    return {
      editableStrings,
      streamMetaByText,
      fontDetails: {},
      baseFonts: [],
      hasSubsetFonts: false,
    };
  }
}

export async function applyContentStreamTextEdits(
  outDoc: PDFDocument,
  page: PDFPage,
  candidates: ExistingTextEditAnnotation[]
): Promise<Set<string>> {
  const appliedIds = new Set<string>();
  if (!candidates.length) return appliedIds;

  const { entries, fontDetails } = await getDecodedPageStreamTexts(outDoc, page);
  if (entries.length === 0) {
    return appliedIds;
  }

  const encoder = new TextEncoder();

  for (const entry of entries) {
    let streamText = entry.text;
    let mutated = false;

    for (const edit of candidates) {
      if (appliedIds.has(edit.id)) continue;
      if (!edit.deleted && edit.newText === edit.originalText) {
        appliedIds.add(edit.id);
        continue;
      }

      const targetNorm = edit.originalText.replace(/\s+/g, ' ').trim();
      if (!targetNorm) continue;

      const matches = findTextOperatorMatches(streamText, true).filter(
        (m) => m.decodedText.replace(/\s+/g, ' ').trim() === targetNorm
      );

      if (matches.length !== 1) continue;
      const match = matches[0];
      const fd = match.state.fontResName
        ? fontDetails[match.state.fontResName]
        : undefined;
      if (fd && (fd.isCID || fd.hasCustomDifferences)) continue;
      if (
        !edit.deleted &&
        !hasAllSupportedStreamGlyphs(edit.newText, fd?.supportedCharCodes ?? edit.supportedCharCodes)
      ) {
        continue;
      }

      const replacementOp = edit.deleted
        ? '() Tj'
        : `(${escapePdfLiteralString(edit.newText)}) Tj`;

      streamText =
        streamText.slice(0, match.start) +
        replacementOp +
        streamText.slice(match.end);
      mutated = true;
      appliedIds.add(edit.id);
    }

    if (mutated && entry.ref) {
      const bytes = new Uint8Array(streamText.length);
      for (let i = 0; i < streamText.length; i++) {
        bytes[i] = streamText.charCodeAt(i) & 0xff;
      }
      const newStream = outDoc.context.flateStream(
        bytes.length ? bytes : encoder.encode(' ')
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      outDoc.context.assign(entry.ref as any, newStream);
    }
  }

  return appliedIds;
}
