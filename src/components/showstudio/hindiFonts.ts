/* Hindi lettering for drones: even strokes with open loops. In fonts with solid
   knobs the loop of म or भ is lost when its centre line is traced, and it reads as प.
   The browser downloads them only when Hindi is written. */
import './hindi-fonts.css';

/** Class that offers both fonts to a page as --font-sky-hindi and --font-sky-hindi-script. */
export const HINDI_FONTS = 'sky-hindi-fonts';

export const hindi = '"Poppins", "Poppins Fallback"';
export const hindiScript = '"Kalam", "Kalam Fallback"';
