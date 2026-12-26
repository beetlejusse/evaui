import type { RegistryEntry } from "./define";
import { balanceScaleEntry } from "./originals/balance-scale";
import { dayArcEntry } from "./originals/day-arc";
import { instantPhotoEntry } from "./originals/instant-photo";
import { labelMakerEntry } from "./originals/label-maker";
import { lenticularCardEntry } from "./originals/lenticular-card";
import { minimapEntry } from "./originals/minimap";
import { nixieDisplayEntry } from "./originals/nixie-display";
import { punchCardEntry } from "./originals/punch-card";
import { shortcutRecorderEntry } from "./originals/shortcut-recorder";
import { zipperEntry } from "./originals/zipper";

/**
 * Components with no counterpart in other libraries, one module each under
 * `./originals`. Every entry names its own category, so they are listed
 * beside their neighbors and not in a group of their own.
 */
export const originalEntries: RegistryEntry[] = [
  shortcutRecorderEntry,
  dayArcEntry,
  minimapEntry,
  balanceScaleEntry,
  punchCardEntry,
  instantPhotoEntry,
  labelMakerEntry,
  nixieDisplayEntry,
  zipperEntry,
  lenticularCardEntry,
];
