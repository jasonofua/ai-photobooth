import { HfInference } from '@huggingface/inference';
import { STYLE_PROMPTS, Style } from '@/lib/types';

const MODEL = 'black-forest-labs/FLUX.1-Kontext-dev';

let _hf: HfInference | null = null;
function getHf(): HfInference {
  if (!_hf) {
    const token = process.env.HUGGINGFACE_API_TOKEN;
    if (!token) {
      throw new Error('HUGGINGFACE_API_TOKEN environment variable is not set');
    }
    _hf = new HfInference(token);
  }
  return _hf;
}

const VALID_STYLES = new Set<string>(['corporate', 'bw_headshot', 'casual']);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const imageFile = formData.get('image') as File | null;
    const style = formData.get('style') as string | null;

    if (!imageFile) {
      return new Response(
        JSON.stringify({ error: 'No image provided.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!style || !VALID_STYLES.has(style)) {
      return new Response(
        JSON.stringify({ error: 'Invalid style. Choose corporate, bw_headshot, or casual.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const prompt = STYLE_PROMPTS[style as Style];
    const hf = getHf();

    const imageBlob = new Blob([await imageFile.arrayBuffer()], {
      type: imageFile.type,
    });

    const result = await hf.imageToImage({
      model: MODEL,
      inputs: imageBlob,
      parameters: {
        prompt,
        guidance_scale: 7.5,
        num_inference_steps: 28,
        strength: 0.75,
      },
    });

    const arrayBuffer = await result.arrayBuffer();

    return new Response(arrayBuffer, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    console.error('Generation error:', error);

    const message =
      error instanceof Error ? error.message : 'Image generation failed.';

    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
