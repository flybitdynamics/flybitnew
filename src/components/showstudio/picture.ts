/* The picture a visitor saves from the show studio: the 3D view drawn again at
   high resolution, with our name in the corner and a "Design preview" label. */

export async function stampPicture(view: HTMLCanvasElement): Promise<Blob> {
  const w = view.width, h = view.height;
  const g = view.getContext('2d')!;
  const u = (w * (w > h * 1.3 ? 0.62 : 1.2)) / 1000; // sizes follow the picture; larger on a phone's squarer one

  // a little shade at the bottom, so the name reads on every venue
  const shade = g.createLinearGradient(0, h - 150 * u, 0, h);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,.72)');
  g.fillStyle = shade;
  g.fillRect(0, h - 150 * u, w, 150 * u);

  const logo = new Image();
  logo.src = '/logo-flybit.png';
  await logo
    .decode()
    .then(() => {
      const lw = 150 * u, lh = (lw * logo.height) / logo.width;
      g.imageSmoothingQuality = 'high';
      g.drawImage(logo, 34 * u, h - 30 * u - lh, lw, lh);
    })
    .catch(() => undefined);

  const sans = getComputedStyle(document.body).getPropertyValue('--font-dm-sans').trim() || 'Arial';
  g.textAlign = 'right';
  g.textBaseline = 'alphabetic';
  g.font = `400 ${19 * u}px ${sans}, Arial, sans-serif`;
  g.fillStyle = 'rgba(255,255,255,.9)';
  g.fillText('Design preview', w - 34 * u, h - 58 * u);
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.fillText('flybitdynamics.com', w - 34 * u, h - 32 * u);

  return new Promise((ok, no) => view.toBlob((b) => (b ? ok(b) : no(new Error('No picture'))), 'image/jpeg', 0.95));
}

/** Saves the picture; on an iPhone the share sheet opens, because only that reaches the photo library. */
export async function savePicture(blob: Blob): Promise<'saved' | 'shared' | 'closed'> {
  const file = new File([blob], 'my-drone-show-flybit.jpg', { type: 'image/jpeg' });
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (apple && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'closed';
      // the share sheet would not open: save the file instead
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'saved';
}
