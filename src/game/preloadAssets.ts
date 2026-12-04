import { PIXAR_MODELS } from './base';
import { PUZZLE_ARTWORK_URLS } from './puzzle';

const MENU_IMAGE_URLS = [
  '/src/assets/images/pixar_cover_hero_1796124238570.jpg',
  '/src/assets/images/pixar_stage1_fortress_1796124239693.jpg',
  '/src/assets/images/pixar_stage2_shipwreck_1796124243291.jpg',
  '/src/assets/images/pixar_stage3_volcano_1796124241931.jpg',
  '/src/assets/images/pixar_stage4_kelp_1796124242011.jpg',
];

export const ALL_APP_IMAGE_URLS: string[] = Array.from(
  new Set([
    ...MENU_IMAGE_URLS,
    PIXAR_MODELS.heroFish,
    PIXAR_MODELS.baseHubBg,
    PIXAR_MODELS.baseSanctuaryMap,
    ...Object.values(PUZZLE_ARTWORK_URLS),
    ...Object.values(PIXAR_MODELS.allies),
    ...Object.values(PIXAR_MODELS.buildings),
  ])
);

const preloadedImageCache = new Map<string, HTMLImageElement>();

function preloadSingleImage(url: string): Promise<void> {
  if (preloadedImageCache.has(url)) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };

    const timer = window.setTimeout(finish, 9000);

    img.onload = () => {
      preloadedImageCache.set(url, img);
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(finish)
          .catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = url;
  });
}

/**
 * Preloads & decodes every image asset used in Coral Bastion before revealing the app,
 * invoking `onProgress(loaded, total)` as each graphic completes.
 */
export async function preloadAllAppImages(
  onProgress?: (loaded: number, total: number) => void
): Promise<void> {
  const urls = ALL_APP_IMAGE_URLS;
  const total = urls.length;
  if (total === 0) {
    onProgress?.(1, 1);
    return;
  }

  let loaded = 0;
  onProgress?.(0, total);

  await Promise.all(
    urls.map((url) =>
      preloadSingleImage(url).finally(() => {
        loaded += 1;
        onProgress?.(loaded, total);
      })
    )
  );
}
