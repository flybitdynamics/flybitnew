/* Hindi lettering for drones: even strokes with open loops. In fonts with solid
   knobs the loop of म or भ is lost when its centre line is traced, and it reads as प.
   The browser downloads them only when Hindi is written. */
import { Kalam, Poppins } from 'next/font/google';

export const hindi = Poppins({ weight: '200', subsets: ['devanagari'], variable: '--font-sky-hindi', preload: false });
export const hindiScript = Kalam({ weight: '300', subsets: ['devanagari'], variable: '--font-sky-hindi-script', preload: false });
