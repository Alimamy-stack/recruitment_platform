const MAX_BYTES = 5 * 1024 * 1024;
const MAX_XML = 1024 * 1024;
const MAX_CHARS = 60_000;
const WORD = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

async function pdfText(data: Uint8Array, signal: AbortSignal) {
  const [pdf, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ]);
  signal.throwIfAborted();
  pdf.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdf.getDocument({
    data, disableFontFace: true, useSystemFonts: false,
    useWorkerFetch: false, stopAtErrors: true,
  });
  // Destroy the worker even if a hostile or damaged document stalls parsing.
  const timeout = AbortSignal.timeout(12_000);
  const cancel = () => { void task.destroy().catch(() => undefined); };
  signal.addEventListener('abort', cancel, { once: true });
  timeout.addEventListener('abort', cancel, { once: true });
  try {
    const doc = await task.promise;
    if (doc.numPages > 20) throw new Error('page-limit');
    let text = '';
    for (let index = 1; index <= doc.numPages && text.length < MAX_CHARS; index++) {
      signal.throwIfAborted();
      const page = await doc.getPage(index);
      const { items } = await page.getTextContent();
      text += items.map((item) => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('') + '\n';
    }
    return text.slice(0, MAX_CHARS);
  } finally {
    signal.removeEventListener('abort', cancel);
    timeout.removeEventListener('abort', cancel);
    await task.destroy().catch(() => undefined);
  }
}

async function docxText(data: Uint8Array, signal: AbortSignal) {
  const { unzipSync } = await import('fflate');
  signal.throwIfAborted();
  const zip = unzipSync(data, {
    filter: (entry) => entry.name === 'word/document.xml' && entry.originalSize > 0 && entry.originalSize <= MAX_XML,
  });
  const main = zip['word/document.xml'];
  if (!main || main.byteLength > MAX_XML) throw new Error('missing-text');
  const xml = new TextDecoder('utf-8', { fatal: true }).decode(main);
  if (/<!(?:DOCTYPE|ENTITY)\b/i.test(xml)) throw new Error('unsupported-xml');
  const dom = new DOMParser().parseFromString(xml, 'application/xml');
  if (dom.querySelector('parsererror')) throw new Error('invalid-xml');
  return [...dom.getElementsByTagNameNS(WORD, 'p')].map((p) =>
    [...p.getElementsByTagNameNS(WORD, 't')].map((node) => node.textContent ?? '').join(''),
  ).join('\n').slice(0, MAX_CHARS);
}

export async function readCv(blob: Blob, signal: AbortSignal) {
  if (blob.size < 5 || blob.size > MAX_BYTES) throw new Error('unsupported-size');
  const data = new Uint8Array(await blob.arrayBuffer());
  signal.throwIfAborted();
  if (new TextDecoder().decode(data.subarray(0, 5)) === '%PDF-') return pdfText(data, signal);
  if (data[0] === 0x50 && data[1] === 0x4b && data[2] === 0x03 && data[3] === 0x04) return docxText(data, signal);
  throw new Error('unsupported-file');
}
