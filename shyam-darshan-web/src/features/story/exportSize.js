import { CROP_WIDTH, cropPlacement } from '../studio/crop.js';

const STORY_UNITS = 120;
const MAX_STORY_UNITS = 240;

export function storyExportSize(image, crop) {
  const placement = cropPlacement(image, crop);
  const photoScale = placement.width / image.width;
  // Choose a 9:16 canvas large enough to retain the source pixels where possible.
  const units = Math.min(
    MAX_STORY_UNITS,
    Math.max(STORY_UNITS, Math.ceil(STORY_UNITS / photoScale - 0.000001))
  );
  const width = (CROP_WIDTH / STORY_UNITS) * units;
  return { width, height: (width * 16) / 9 };
}
