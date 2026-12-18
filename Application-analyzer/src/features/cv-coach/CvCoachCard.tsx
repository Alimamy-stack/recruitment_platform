import { useEffect, useRef, useState } from 'react';
import axios from '../../api/axios';
import { compareCv, track } from './suggestions.mjs';

type Result = ReturnType<typeof compareCv>;

export default function CvCoachCard() {
  const [trackSelected, setTrackSelected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [notice, setNotice] = useState('');
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  async function compare() {
    if (!trackSelected || active.current) return;
    const request = new AbortController();
    active.current = request;
    setResult(null);
    setNotice('');
    setBusy(true);
    try {
      const [{ data }, { readCv }] = await Promise.all([
        axios.get<Blob>('/access/cv-coach/resume/', {
          responseType: 'blob', signal: request.signal, timeout: 15_000,
        }),
        import('./readCv'),
      ]);
      const text = (await readCv(data, request.signal)).trim();
      if (text.replace(/[^\p{L}]/gu, '').length < 30) {
        setNotice('We couldn’t find enough readable text. Try a text-based PDF or Word CV instead of a scan.');
      } else {
        setResult(compareCv(text));
      }
    } catch (error) {
      if (request.signal.aborted) return;
      const status = (error as { response?: { status?: number } }).response?.status;
      setNotice(status === 404
        ? 'No compatible saved CV found. This tool uses the PDF or Word CV from your latest application.'
        : 'We couldn’t read this CV. Try again or use a text-based PDF or Word CV.');
    } finally {
      if (active.current === request) active.current = null;
      if (!request.signal.aborted) setBusy(false);
    }
  }

  return (
    <section aria-labelledby="cv-coach-title" className="mb-8 min-w-0 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-slate-900 sm:p-6">
      <h2 id="cv-coach-title" className="text-xl font-bold text-emerald-950">CV Coach</h2>
      <p className="mt-2">See what your saved CV shows for the track you’re interested in, and get one practical next step.</p>
      <p className="mt-2 text-sm text-slate-700">Optional, private guidance. The comparison runs in your browser. It does not save the results, share them with recruiters, or change an application.</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="w-full min-w-0 text-sm font-semibold sm:w-auto">
          Target track
          <select disabled={busy} value={trackSelected ? 'software' : ''} onChange={(event) => {
            setTrackSelected(event.target.value === 'software'); setResult(null); setNotice('');
          }} className="mt-1 block min-h-11 w-full rounded-md border border-slate-500 bg-white p-2 text-base">
            <option value="">Choose a track</option>
            <option value="software">{track.label}</option>
          </select>
        </label>
        <button type="button" disabled={!trackSelected || busy} onClick={() => { void compare(); }}
          className="min-h-11 rounded-md bg-emerald-800 px-4 py-2 font-semibold text-white disabled:opacity-50">
          {busy ? 'Reading your CV…' : 'Compare my CV'}
        </button>
      </div>
      <a className="mt-4 inline-flex min-h-11 items-center font-semibold text-emerald-900 underline"
        href="/resources/thinkgreen-recommended-cv-template.docx" download>
        Download ThinkGreen’s recommended CV template (Word)
      </a>
      <div role="status" aria-live="polite" aria-busy={busy}>
        {notice && <p className="mt-3">{notice}</p>}
        {result && (
          <div className="mt-3 break-words rounded-lg border border-emerald-200 bg-white p-4">
            <h3 className="font-semibold">Shown in your CV</h3>
            {result.matched.length ? <ul className="ml-5 list-disc">{result.matched.map((skill) => <li key={skill}>{skill}</li>)}</ul>
              : <p>No clear examples found for this track.</p>}
            <h3 className="mt-3 font-semibold">Not clearly shown in your CV</h3>
            {result.unshown.length ? <ul className="ml-5 list-disc">{result.unshown.map((skill) => <li key={skill}>{skill}</li>)}</ul>
              : <p>Your CV shows examples for each item in this starter checklist.</p>}
            <p className="mt-2 text-sm">What isn’t shown here isn’t proof that you lack the skill.</p>
            <h3 className="mt-3 font-semibold">One practical next step</h3>
            <p>{result.next}</p>
            <button type="button" className="mt-3 min-h-11 font-semibold text-emerald-900 underline" onClick={() => setResult(null)}>Clear results</button>
          </div>
        )}
      </div>
    </section>
  );
}
