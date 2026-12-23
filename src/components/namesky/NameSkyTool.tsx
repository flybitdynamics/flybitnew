'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { trackEvent } from '@/components/Analytics';
import {
  COLOURS, DRONES, LANGUAGES, LETTERS, OCCASIONS, SCENES, START, SYMBOLS,
  buildScenes, cleanText, countLetters, designFromHash, inTurns, isHindi, isLatin, linesOf, occasionOf, whatsAppUrl,
  type Design, type OccasionId,
} from './design';
import { hasEnglish, toHindi } from './hindi';
import { createSky, type Sky } from './sky';

// downloaded only when someone opens it
const SkyCameraView = dynamic(() => import('./SkyCameraView'), { ssr: false });

const chip = (on: boolean) =>
  `min-h-[40px] px-3.5 rounded-[2px] border text-[0.8rem] transition-colors ${
    on ? 'border-gold bg-gold/15 text-gold' : 'border-white/15 text-text-muted hover:border-gold/50 hover:text-text'
  }`;

function Choice<T extends string | number>({ label, value, options, onPick }: {
  label: string;
  value: T;
  options: { id: T; label: string; dot?: string }[];
  onPick: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <div className="text-[0.78rem] text-text-muted mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onPick(o.id)} className={chip(value === o.id)}>
            <span className="flex items-center gap-2">
              {o.dot && <span className="w-3 h-3 rounded-full" style={{ background: o.dot }} aria-hidden="true" />}
              {o.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** The Hindi spellings of one name, when English letters leave a choice. */
function Spelling({ text, picked, onPick }: { text: string; picked: string; onPick: (s: string) => void }) {
  if (!hasEnglish(text)) return null;
  const guesses = toHindi(text);
  const options = [...new Set([...guesses, picked].filter(Boolean))];
  if (options.length < 2) return null;
  return <Choice label={`Right spelling of ${text.trim()}`} value={picked || guesses[0]} options={options.map((id) => ({ id, label: id }))} onPick={onPick} />;
}

export default function NameSkyTool() {
  const [design, setDesign] = useState<Design>(START);
  const [size, setSize] = useState('');
  const [nudge, setNudge] = useState(false);
  const [note, setNote] = useState('');
  const [camera, setCamera] = useState(false);
  const closeCamera = useCallback(() => setCamera(false), []);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const skyRef = useRef<Sky | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const occasion = occasionOf(design);
  const lines = linesOf(design);
  const typed = design.a.trim() !== '';
  const turns = inTurns(design);
  const perLetter = design.drones / Math.max(...(turns ? lines.map((l) => countLetters([l])) : [countLetters(lines)]));
  const set = (part: Partial<Design>) => setDesign((d) => ({ ...d, ...part }));

  useEffect(() => {
    const sky = createSky(canvasRef.current!);
    skyRef.current = sky;
    return () => { sky.destroy(); skyRef.current = null; };
  }, []);

  // A shared design arrives after the #. Read it, then take the names out of the address bar.
  useEffect(() => {
    const open = () => {
      // flybitdynamics.com/sky lands here
      if (window.location.hash === '#camera') {
        setCamera(true);
        window.history.replaceState(window.history.state, '', window.location.pathname);
        return;
      }
      const shared = designFromHash(window.location.hash);
      if (!shared) return;
      setDesign(shared);
      window.history.replaceState(window.history.state, '', window.location.pathname);
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);

  // Fly the design a moment after the last change.
  useEffect(() => {
    let live = true;
    const timer = window.setTimeout(async () => {
      const scenes = await buildScenes(design);
      if (!live || !skyRef.current) return;
      skyRef.current.show(scenes, design.scene);
      const wide = Math.round(Math.max(...scenes.map((f) => f.width)) / 5) * 5;
      setSize(`${design.drones} drones, about ${wide} m wide${scenes.length > 1 ? '. Long names fly one after the other, so every letter stays clear.' : ''}`);
    }, 250);
    return () => { live = false; window.clearTimeout(timer); };
  }, [design]);

  // The site's own WhatsApp buttons on this page carry the design too, once there is one.
  useEffect(() => {
    if (!typed) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.('a[href*="wa.me/"]')) return;
      e.preventDefault();
      window.open(whatsAppUrl(design), '_blank', 'noopener');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [design, typed]);

  const pickOccasion = (id: OccasionId) => {
    const next = OCCASIONS.find((o) => o.id === id)!;
    // keep what the visitor typed; only replace a second line we filled in ourselves
    const own = design.b && design.b !== occasion.fillB ? design.b : '';
    set({ occasion: id, ...next.look, b: own || (next.fillB ?? ''), hindiB: own ? design.hindiB : '' });
  };

  const needName = () => {
    if (typed) return false;
    setNudge(true);
    nameRef.current?.focus();
    return true;
  };

  const send = () => {
    if (needName()) return;
    // counted without the names or the message
    trackEvent('whatsapp_click', { link_text: 'Name in the sky design', occasion: design.occasion });
    window.open(whatsAppUrl(design), '_blank', 'noopener');
  };

  const picture = async (share: boolean) => {
    if (needName() || !skyRef.current) return;
    setNote('Making your picture…');
    try {
      const blob = await skyRef.current.picture();
      const file = new File([blob], 'my-name-in-the-sky-flybit.jpg', { type: 'image/jpeg' });
      trackEvent(share ? 'name_sky_share' : 'name_sky_save', { occasion: design.occasion });
      if (share && navigator.canShare?.({ files: [file] })) {
        setNote('');
        await navigator.share({ files: [file], text: 'My name in the sky, designed on flybitdynamics.com/name-in-the-sky' });
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setNote('Picture saved to your downloads.');
    } catch (e) {
      // closing the share sheet is not an error
      setNote((e as Error).name === 'AbortError' ? '' : 'The picture could not be made. Please try again.');
    }
  };

  const input = 'w-full bg-white/[0.04] border border-white/20 focus:border-gold outline-none rounded-[2px] px-4 py-3 text-[16px] text-text placeholder:text-white/55 transition-colors';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,1fr)] lg:grid-rows-[auto_1fr] gap-x-10 gap-y-6 font-sans">
      {/* words */}
      <div className="lg:col-start-2 space-y-5">
        <Choice label="What is it for?" value={design.occasion} options={OCCASIONS} onPick={pickOccasion} />
        <Choice label="Write it in" value={design.language} options={LANGUAGES} onPick={(language) => set({ language })} />
        <div className="grid grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-[0.78rem] text-text-muted mb-2">{occasion.a}</span>
            <input
              ref={nameRef}
              value={design.a}
              onChange={(e) => { set({ a: cleanText(e.target.value), hindiA: '' }); setNudge(false); }}
              placeholder={occasion.example[0]}
              autoComplete="off"
              className={input}
              aria-invalid={nudge}
              aria-describedby="sky-hint"
            />
          </label>
          <label className="block">
            <span className="block text-[0.78rem] text-text-muted mb-2">{occasion.b}</span>
            <input value={design.b} onChange={(e) => set({ b: cleanText(e.target.value), hindiB: '' })} placeholder={occasion.example[1]} autoComplete="off" className={input} />
          </label>
        </div>
        {design.language === 'hi' && typed && (
          <div className="space-y-3">
            <Spelling text={design.a} picked={design.hindiA} onPick={(hindiA) => set({ hindiA })} />
            <Spelling text={design.b} picked={design.hindiB} onPick={(hindiB) => set({ hindiB })} />
          </div>
        )}
        <p id="sky-hint" aria-live="polite" className={`text-[0.8rem] leading-relaxed ${nudge ? 'text-gold' : 'text-text-muted'}`}>
          {nudge
            ? 'Type a name first, then send it.'
            : typed && perLetter < 9
              ? `That is a lot of letters for ${design.drones} drones. ${design.drones < 200 ? 'Choose 200 drones, or a shorter name.' : 'A shorter name or initials will look sharper.'}`
              : design.language === 'hi'
                ? 'Type in English letters and we write it in Hindi. If the spelling is not right, type the name in Hindi.'
                : 'Choose हिन्दी to see it in Hindi. You can also type in ગુજરાતી and other languages.'}
        </p>
      </div>

      {/* sky */}
      <div className="lg:col-start-1 lg:row-start-1 lg:row-span-2">
        <div className="relative lg:sticky lg:top-24">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`Preview of ${design.drones} drones writing ${lines.join(' and ')} in the night sky`}
            className="block w-full aspect-[4/5] sm:aspect-[4/3] lg:aspect-[5/4] rounded-[3px] border border-gold/15 bg-[#05070f]"
          />
          <div className="absolute left-3 top-3 text-[0.72rem] text-white/80 bg-black/45 px-2.5 py-1 rounded-[2px]">Design preview</div>
          <div className="mt-2 text-[0.78rem] text-text-muted min-h-[1.4em]">{size}</div>
          <button
            type="button"
            onClick={() => setCamera(true)}
            className="mt-3 w-full min-h-[52px] px-4 flex items-center justify-center gap-3 border border-gold text-gold hover:bg-gold hover:text-black font-semibold text-[0.95rem] rounded-[2px] transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8h4l2-3h6l2 3h4v11H3z" />
              <circle cx="12" cy="13" r="3.6" />
            </svg>
            See it over my own venue
          </button>
        </div>
      </div>

      {/* look and send */}
      <div className="lg:col-start-2 space-y-5">
        <Choice label="Symbol" value={design.symbol} options={SYMBOLS} onPick={(symbol) => set({ symbol })} />
        <Choice label="Colour" value={design.colour} options={COLOURS.map((c) => ({ id: c.id, label: c.label, dot: c.text.length > 2 ? 'linear-gradient(#ff8a1f 33%, #fff 33% 66%, #25d366 66%)' : c.id === 'rose' ? c.symbol : c.text[0] }))} onPick={(colour) => set({ colour })} />
        {(lines.every(isLatin) || lines.some(isHindi)) && <Choice label="Letters" value={lines.some(isHindi) && design.letters === 'tall' ? 'classic' : design.letters} options={lines.some(isHindi) ? LETTERS.filter((l) => l.id !== 'tall') : LETTERS} onPick={(letters) => set({ letters })} />}
        <Choice label="Place" value={design.scene} options={SCENES} onPick={(scene) => set({ scene })} />
        <Choice label="Drones" value={design.drones} options={DRONES.map((n) => ({ id: n, label: String(n) }))} onPick={(drones) => set({ drones })} />

        <div className="pt-3 space-y-3">
          <button type="button" onClick={send} className="w-full min-h-[52px] bg-[#25D366] hover:bg-[#3be07a] text-black font-semibold text-[0.95rem] rounded-[2px] transition-colors">
            Send my design on WhatsApp
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => picture(false)} className="min-h-[46px] border border-white/20 hover:border-gold hover:text-gold text-text text-[0.85rem] rounded-[2px] transition-colors">Save picture</button>
            <button type="button" onClick={() => picture(true)} className="min-h-[46px] border border-white/20 hover:border-gold hover:text-gold text-text text-[0.85rem] rounded-[2px] transition-colors">Share picture</button>
          </div>
          <p aria-live="polite" className="text-[0.8rem] text-text-muted leading-relaxed">
            {note || 'WhatsApp opens with your design ready to send. We reply with ideas and a quote; shows start from ₹4 lakh.'}
          </p>
        </div>
      </div>
      {camera && <SkyCameraView design={design} onClose={closeCamera} />}
    </div>
  );
}
