// Stills of each demo's main screen, shown inside the phone when JavaScript is off.
// Regenerate with `npm run stills` after changing a demo.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/demos/*-still.png', { eager: true });
const pick = (name: string) => files[`../assets/demos/${name}-still.png`]?.default;

export const stills = { trove: pick('trove'), spoor: pick('spoor'), trek: pick('trek') };
