export type BgModelVariant = 'isnet_quint8' | 'isnet_fp16';

export interface BgModelOption {
  id: BgModelVariant;
  label: string;
  modelSizeLabel: string;
  description: string;
}

export const BG_CACHE_NAME = 'ifh-bg-removal-v1';
const IMGLY_DATA_BASE = 'https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/';

export const BG_MODEL_OPTIONS: Record<BgModelVariant, BgModelOption> = {
  isnet_quint8: {
    id: 'isnet_quint8',
    label: 'Compact (8-bit quantized)',
    modelSizeLabel: 'quantized IS-Net model',
    description:
      '8-bit quantized IS-Net model (faster downloads & lower mobile memory usage).',
  },
  isnet_fp16: {
    id: 'isnet_fp16',
    label: 'High Precision (FP16)',
    modelSizeLabel: 'FP16 IS-Net model',
    description:
      'Half-precision IS-Net model for fine hair & intricate edges (larger download).',
  },
};

interface ResourceEntry {
  chunks?: Array<{ name: string }>;
}

export async function isBgModelCached(model: BgModelVariant = 'isnet_quint8'): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(BG_CACHE_NAME);
    const resJson = await cache.match(`${IMGLY_DATA_BASE}resources.json`);
    if (!resJson) return false;

    const map = (await resJson.json()) as Record<string, ResourceEntry>;
    const requiredKeys = [`/models/${model}`, '/onnxruntime-web/ort-wasm-simd-threaded.wasm'];

    for (const key of requiredKeys) {
      const chunks = map[key]?.chunks;
      if (!chunks?.length) return false;
      for (const chunk of chunks) {
        const chunkUrl = new URL(chunk.name, IMGLY_DATA_BASE).toString();
        const hit = await cache.match(chunkUrl);
        if (!hit) return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}
