import { BG_CACHE_NAME, type BgModelVariant } from './bgModelMeta';

const IMGLY_DATA_HOST = 'https://staticimgly.com/@imgly/background-removal-data/';

let activeFetchIntercepts = 0;
let originalFetchRef: typeof globalThis.fetch | null = null;

function installScopedModelCacheFetch() {
  if (typeof globalThis.fetch !== 'function' || typeof caches === 'undefined') {
    return () => {};
  }

  if (activeFetchIntercepts === 0) {
    const origFetch = globalThis.fetch.bind(globalThis);
    originalFetchRef = origFetch;

    globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.href
            : input.url;

      const isGet = !init?.method || init.method.toUpperCase() === 'GET';
      if (isGet && url.startsWith(IMGLY_DATA_HOST)) {
        try {
          const cache = await caches.open(BG_CACHE_NAME);
          const cached = await cache.match(url);
          if (cached) {
            return cached;
          }
          const response = await origFetch(input, init);
          if (response.ok) {
            try {
              await cache.put(url, response.clone());
            } catch {
              // Ignore Cache Storage quota or private-mode write errors
            }
          }
          return response;
        } catch {
          return origFetch(input, init);
        }
      }

      return origFetch(input, init);
    };
  }

  activeFetchIntercepts += 1;

  return () => {
    activeFetchIntercepts = Math.max(0, activeFetchIntercepts - 1);
    if (activeFetchIntercepts === 0 && originalFetchRef) {
      globalThis.fetch = originalFetchRef;
      originalFetchRef = null;
    }
  };
}

export interface BgRemovalProgress {
  stage: string;
  percent: number;
}

function formatProgressEvent(key: string, current: number, total: number): BgRemovalProgress {
  const pct = total > 0 ? Math.min(100, Math.max(0, Math.round((current / total) * 100))) : 0;

  if (key.startsWith('fetch:/onnxruntime-web/')) {
    return { stage: `Downloading WASM runtime… ${pct}%`, percent: pct };
  }
  if (key.startsWith('fetch:/models/')) {
    return { stage: `Downloading AI model… ${pct}%`, percent: pct };
  }
  if (key.startsWith('fetch:')) {
    return { stage: `Downloading assets… ${pct}%`, percent: pct };
  }
  if (key === 'compute:decode') {
    return { stage: 'Decoding image…', percent: 25 };
  }
  if (key === 'compute:inference') {
    return { stage: 'Running neural edge detection…', percent: 60 };
  }
  if (key === 'compute:mask') {
    return { stage: 'Applying transparency mask…', percent: 85 };
  }
  if (key === 'compute:encode') {
    return { stage: 'Encoding transparent PNG…', percent: pct >= 100 ? 100 : 95 };
  }
  return { stage: `Processing… ${pct}%`, percent: pct };
}

export async function runBackgroundRemoval(
  inputBlob: Blob,
  options: {
    model: BgModelVariant;
    onProgress?: (progress: BgRemovalProgress) => void;
  }
): Promise<Blob> {
  options.onProgress?.({ stage: 'Loading AI runtime…', percent: 5 });
  const { removeBackground } = await import('@imgly/background-removal');

  const releaseFetch = installScopedModelCacheFetch();
  try {
    const resultBlob = await removeBackground(inputBlob, {
      model: options.model,
      device: 'cpu',
      fetchArgs: { cache: 'force-cache' },
      output: {
        format: 'image/png',
        quality: 0.9,
      },
      progress: (key: string, current: number, total: number) => {
        options.onProgress?.(formatProgressEvent(key, current, total));
      },
    });
    options.onProgress?.({ stage: 'Done', percent: 100 });
    return resultBlob;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (
      message.includes('Failed to fetch') ||
      message.includes('NetworkError') ||
      message.includes('Resource metadata not found')
    ) {
      throw new Error(
        'Could not download the browser AI model. Check your internet connection and try again.'
      );
    }
    if (message.toLowerCase().includes('memory') || message.toLowerCase().includes('allocation')) {
      throw new Error(
        'Your device ran out of memory processing this image. Try resizing it smaller first with Image Resizer.'
      );
    }
    throw err instanceof Error ? err : new Error(message);
  } finally {
    releaseFetch();
  }
}
