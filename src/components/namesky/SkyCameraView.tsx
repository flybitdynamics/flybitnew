'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/components/Analytics';
import { buildScenes, linesOf, whatsAppUrl, type Design } from './design';
import { createSkyCamera, type SkyCamera } from './skyCamera';

type Step = 'intro' | 'starting' | 'live' | 'recording' | 'result';
type Result = { url: string; file: File; clip: boolean };

const plain = 'min-h-[46px] px-4 border border-white/30 bg-black/55 hover:border-gold hover:text-gold text-white text-[0.88rem] rounded-[2px] transition-colors disabled:opacity-40';
const strong = 'min-h-[52px] px-5 bg-gold hover:bg-gold-light text-black font-semibold text-[0.95rem] rounded-[2px] transition-colors';

/** Asks an iPhone for its motion sensors. Other phones need no question. */
async function askSensors(): Promise<void> {
  const ask = (window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined)?.requestPermission;
  if (ask) await ask().catch(() => 'denied');
}

function cameraProblem(e: unknown): string {
  const name = (e as Error)?.name;
  if (name === 'NotAllowedError') return 'The camera is not allowed for this page. Allow it in your browser’s settings, or use a photo of the venue.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'No camera was found on this device. Use a photo of the venue instead.';
  if (name === 'NotReadableError') return 'Another app is using the camera. Close it and try again.';
  return 'This browser cannot open the camera. Open this page in Chrome or Safari, or use a photo of the venue.';
}

export default function SkyCameraView({ design, onClose }: { design: Design; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const skyRef = useRef<SkyCamera | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const openRef = useRef(true);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const [step, setStep] = useState<Step>('intro');
  const [fromPhoto, setFromPhoto] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [follows, setFollows] = useState(false); // the phone tells us how it turns
  const [night, setNight] = useState(false);
  const [size, setSize] = useState(1);
  const [left, setLeft] = useState(0);
  const [note, setNote] = useState('');
  const [result, setResult] = useState<Result | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    openRef.current = true;
    const dialog = dialogRef.current!;
    if (!dialog.open) dialog.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const sky = createSkyCamera(canvasRef.current!);
    skyRef.current = sky;
    return () => {
      openRef.current = false;
      document.body.style.overflow = before;
      stopRef.current?.();
      stopCamera();
      sky.destroy();
      skyRef.current = null;
    };
  }, []);

  useEffect(() => {
    let live = true;
    buildScenes(design).then((s) => { if (live) skyRef.current?.pictures(s); });
    return () => { live = false; };
  }, [design]);

  useEffect(() => { skyRef.current?.size(size); }, [size]);
  useEffect(() => { skyRef.current?.night(night); }, [night]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  const ready = (photo: boolean) => {
    const sky = skyRef.current!;
    setFromPhoto(photo);
    setNight(sky.isBright());
    setNote('');
    setStep('live');
    trackEvent('sky_camera_open', { source: photo ? 'photo' : 'camera' });
  };

  const openCamera = async () => {
    setNote('');
    setStep('starting');
    const sensors = askSensors(); // must be the first thing after the tap, or an iPhone refuses
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('No camera support');
      await sensors;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      if (!openRef.current || !skyRef.current) { stream.getTracks().forEach((t) => t.stop()); return; } // closed while waiting
      streamRef.current = stream;
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      skyRef.current.source(video);
      // the first frames of a camera are often dark
      await new Promise((r) => window.setTimeout(r, 500));
      if (skyRef.current) ready(false);
    } catch (e) {
      stopCamera();
      if (!openRef.current) return;
      setNote(cameraProblem(e));
      setStep('intro');
    }
  };

  const openPhoto = async (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
      stopCamera();
      skyRef.current?.source(img);
      ready(true);
      skyRef.current?.launch();
      setPlaced(true);
    } catch {
      setNote('This photo could not be opened. Try a JPG or PNG picture.');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const launch = () => { skyRef.current?.launch(); setFollows(!!skyRef.current?.hasSensors()); setPlaced(true); };
  const move = () => { skyRef.current?.aim(); setPlaced(false); };

  const show = (blob: Blob, clip: boolean) => {
    const ext = !clip ? 'jpg' : blob.type.includes('mp4') ? 'mp4' : 'webm';
    const file = new File([blob], `drone-show-over-my-venue-flybit.${ext}`, { type: blob.type });
    setResult({ url: URL.createObjectURL(blob), file, clip });
    setNote('');
    setStep('result');
  };

  const photo = async () => {
    try { show(await skyRef.current!.photo(), false); trackEvent('sky_camera_photo'); } catch { setNote('The picture could not be made. Please try again.'); }
  };

  const record = async () => {
    const sky = skyRef.current!;
    sky.launch(); // the clip starts with the take-off
    setPlaced(true);
    let clip: ReturnType<SkyCamera['record']> = null;
    try { clip = sky.record(sky.length(), setLeft); } catch { /* handled below */ }
    if (!clip) { setNote('This browser cannot record a clip. Take a picture instead.'); return; }
    setStep('recording');
    stopRef.current = clip.stop;
    try {
      const blob = await clip.done;
      if (!openRef.current) return;
      show(blob, true);
      trackEvent('sky_camera_clip');
    } catch {
      if (!openRef.current) return;
      setNote('The clip could not be recorded. Please try again.');
      setStep('live');
    } finally { stopRef.current = null; }
  };

  const save = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result.url;
    a.download = result.file.name;
    a.click();
    setNote('Saved to your downloads.');
  };

  const share = async () => {
    if (!result) return;
    trackEvent('sky_camera_share', { kind: result.clip ? 'clip' : 'picture' });
    if (!navigator.canShare?.({ files: [result.file] })) { save(); return; }
    try {
      await navigator.share({ files: [result.file], text: 'Our names in the sky, over our own venue. Try yours: https://www.flybitdynamics.com/sky' });
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setNote('Sharing did not work here. Save it, then send it from your gallery.');
    }
  };

  const quote = () => {
    trackEvent('whatsapp_click', { link_text: 'Sky camera design', occasion: design.occasion });
    window.open(whatsAppUrl(design), '_blank', 'noopener');
  };

  const again = () => { setResult(null); setNote(''); setStep('live'); skyRef.current?.launch(); };

  // one finger moves the drones, two fingers change their size
  const onDown = (e: React.PointerEvent) => { fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); e.currentTarget.setPointerCapture(e.pointerId); };
  const onUp = (e: React.PointerEvent) => { fingers.current.delete(e.pointerId); };
  const onMove = (e: React.PointerEvent) => {
    const was = fingers.current.get(e.pointerId);
    if (!was) return;
    const now = { x: e.clientX, y: e.clientY };
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const k = Math.hypot(now.x - other.x, now.y - other.y) / Math.max(20, Math.hypot(was.x - other.x, was.y - other.y));
      setSize((s) => Math.min(1.8, Math.max(0.35, s * k)));
    } else skyRef.current?.drag(now.x - was.x, now.y - was.y);
    fingers.current.set(e.pointerId, now);
  };
  const live = step === 'live' || step === 'recording';
  const close = useCallback(() => onClose(), [onClose]);

  const photoButton = (label: string, look: string) => (
    <label className={`${look} flex items-center justify-center text-center cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-gold`}>
      {label}
      <input type="file" accept="image/*" className="sr-only" onChange={(e) => { openPhoto(e.target.files?.[0]); e.target.value = ''; }} />
    </label>
  );

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => { if (e.target !== e.currentTarget) return; e.preventDefault(); close(); }}
      aria-label="See the drones over your own venue"
      className="m-0 w-screen h-[100dvh] max-w-none max-h-none bg-black text-text font-sans p-0 overflow-hidden"
    >
      <video ref={videoRef} playsInline muted className="absolute w-px h-px opacity-0 pointer-events-none" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${design.drones} drones writing ${linesOf(design).join(' and ')} over your venue`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className={`absolute inset-0 w-full h-full touch-none ${live ? '' : 'invisible'}`}
      />

      {live && (
        <>
          <div className="absolute inset-x-0 top-0 p-4 pr-20 bg-gradient-to-b from-black/70 to-transparent pointer-events-none">
            <p className="text-[0.95rem] text-white leading-snug" aria-live="polite">
              {step === 'recording'
                ? `Recording, ${left} s left`
                : placed
                  ? fromPhoto || !follows ? 'Drag to move the drones. Pinch or use the slider for size.' : 'Turn slowly and look around. Drag to move the drones.'
                  : 'Point your phone at the sky above your venue, then tap Start the show.'}
            </p>
            {step === 'live' && <p className="mt-1 text-[0.76rem] text-white/75">Design preview. Real size and height depend on the venue.</p>}
          </div>

          <div className="absolute inset-x-0 bottom-0 px-4 pt-12 pb-[max(1rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-black/80 to-transparent">
            <div className="max-w-[520px] mx-auto space-y-3">
              {note && <p role="alert" className="text-[0.85rem] text-gold">{note}</p>}
              {step === 'recording' ? (
                <button type="button" onClick={() => stopRef.current?.()} className={`${strong} w-full`}>Stop recording</button>
              ) : (
                <>
                  <div className="flex items-center gap-4">
                    <label className="flex-1 flex items-center gap-3 text-[0.82rem] text-white">
                      Size
                      <input type="range" min={0.35} max={1.8} step={0.01} value={size} onChange={(e) => setSize(Number(e.target.value))} className="flex-1 min-w-0 h-8 accent-[#c9a84c]" />
                    </label>
                    <button type="button" aria-pressed={night} onClick={() => setNight((n) => !n)} className={`min-h-[40px] px-3.5 rounded-[2px] border text-[0.82rem] ${night ? 'border-gold bg-black/60 text-gold' : 'border-white/30 bg-black/55 text-white'}`}>
                      Night look
                    </button>
                  </div>
                  {placed ? (
                    <div className="grid grid-cols-3 gap-2">
                      <button type="button" onClick={fromPhoto ? launch : move} className={plain}>{fromPhoto ? 'Replay' : 'Move'}</button>
                      <button type="button" onClick={photo} className={plain}>Picture</button>
                      <button type="button" onClick={record} className={`${strong} !min-h-[46px] !px-2 !text-[0.88rem]`}>Record clip</button>
                    </div>
                  ) : (
                    <button type="button" onClick={launch} className={`${strong} w-full`}>Start the show</button>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}

      {(step === 'intro' || step === 'starting') && (
        <div className="absolute inset-0 overflow-y-auto flex">
          <div className="m-auto w-full max-w-[460px] px-6 py-20">
            <h2 className="font-cormorant text-[2.3rem] font-light leading-[1.08] mb-4">See it over <em className="text-gold italic">your own venue</em></h2>
            <p className="text-[0.95rem] text-text-muted leading-relaxed mb-7">
              Stand where your guests will be and point your phone at the sky. The drones write your design above the place, and you can record a clip for the family.
            </p>
            <div className="grid gap-3">
              <button type="button" disabled={step === 'starting'} onClick={openCamera} className={`${strong} disabled:opacity-60`}>{step === 'starting' ? 'Opening the camera…' : 'Open my camera'}</button>
              {photoButton('Use a photo of the venue', plain)}
            </div>
            {note && <p role="alert" className="mt-4 text-[0.88rem] text-gold leading-relaxed">{note}</p>}
            <p className="mt-6 text-[0.82rem] text-text-muted leading-relaxed">
              Your phone will ask to use the camera and motion sensors. The camera picture and photos stay on your phone; nothing is sent to us unless you share it.
            </p>
          </div>
        </div>
      )}

      {step === 'result' && result && (
        <div className="absolute inset-0 overflow-y-auto bg-black flex">
          <div className="m-auto w-full max-w-[460px] px-6 py-16">
            {result.clip
              ? <video src={result.url} controls autoPlay loop muted playsInline className="mx-auto max-h-[52dvh] max-w-full rounded-[3px] border border-gold/20" />
              // eslint-disable-next-line @next/next/no-img-element -- a picture made on this device
              : <img src={result.url} alt="Your design over your venue" className="mx-auto max-h-[52dvh] max-w-full rounded-[3px] border border-gold/20" />}
            <div className="mt-5 grid gap-3">
              <button type="button" onClick={share} className={strong}>Share with family</button>
              <button type="button" onClick={quote} className="min-h-[52px] px-5 bg-[#25D366] hover:bg-[#3be07a] text-black font-semibold text-[0.95rem] rounded-[2px] transition-colors">Ask Flybit for a quote on WhatsApp</button>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={save} className={plain}>Save</button>
                <button type="button" onClick={again} className={plain}>Try again</button>
              </div>
            </div>
            <p aria-live="polite" className="mt-4 text-[0.82rem] text-text-muted leading-relaxed">{note || 'WhatsApp opens with your design details. Add the clip to the chat if you want us to see the place. Shows start from ₹4 lakh.'}</p>
          </div>
        </div>
      )}

      <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 w-11 h-11 rounded-full border border-white/30 bg-black/60 text-white hover:text-gold hover:border-gold text-lg">✕</button>
    </dialog>
  );
}
