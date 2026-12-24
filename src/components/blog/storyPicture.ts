const W = 1080;
const H = 1920;

function load(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}

/** A tall picture of an article for an Instagram story: logo, cover, title and our web address. */
export async function storyPicture(title: string, image: string): Promise<File> {
  // the site's own image service, so a cover stored elsewhere can also be drawn
  const cover = await load(`/_next/image?url=${encodeURIComponent(image)}&w=1080&q=75`).catch(() => null);
  const logo = await load('/logo.png');

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#030405';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';

  // Instagram covers the top and bottom of a story with its own buttons
  const logoW = 320;
  ctx.drawImage(logo, (W - logoW) / 2, 260, logoW, (logoW * logo.naturalHeight) / logo.naturalWidth);

  if (cover) {
    const fit = Math.min(W / cover.naturalWidth, 640 / cover.naturalHeight);
    const w = cover.naturalWidth * fit;
    const h = cover.naturalHeight * fit;
    ctx.drawImage(cover, (W - w) / 2, 480 + (640 - h) / 2, w, h);
  }
  const top = cover ? 1220 : 860;

  const heading = document.querySelector('h1');
  const serif = heading ? getComputedStyle(heading).fontFamily : 'Georgia, serif';
  const sans = getComputedStyle(document.body).fontFamily;
  let size = 84;
  let lines: string[];
  do {
    size -= 4;
    ctx.font = `400 ${size}px ${serif}`;
    lines = wrap(ctx, title, W - 160);
  } while (lines.length > 4 && size > 44);
  ctx.fillStyle = '#f4efe2';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, top + i * size * 1.12));

  ctx.fillStyle = '#e0b84f';
  ctx.font = `500 38px ${sans}`;
  ctx.fillText('Read it on flybitdynamics.com', W / 2, top + lines.length * size * 1.12 + 30);

  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.92));
  if (!blob) throw new Error('No picture');
  return new File([blob], 'flybit-story.jpg', { type: 'image/jpeg' });
}
