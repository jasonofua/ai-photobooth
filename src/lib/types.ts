export type Style = 'corporate' | 'bw_headshot' | 'casual';

export interface StyleOption {
  id: Style;
  label: string;
  description: string;
}

export const STYLES: StyleOption[] = [
  { id: 'corporate', label: 'Corporate', description: 'Studio' },
  { id: 'bw_headshot', label: 'B&W', description: 'Artistic' },
  { id: 'casual', label: 'Casual', description: 'Outdoor' },
];

export const STYLE_PROMPTS: Record<Style, string> = {
  corporate:
    'Transform this photo into a professional corporate headshot portrait. The person should appear in business attire against a clean professional studio background. Shallow depth of field, f1.8 aperture, 55mm lens, studio lighting, high quality professional photography, 4k.',
  bw_headshot:
    'Transform this photo into a dramatic black and white artistic headshot. Moody studio lighting, high contrast, artistic composition, detailed facial features and texture, fashion photography style.',
  casual:
    'Transform this photo into a casual lifestyle portrait. Cozy cafe background, warm natural golden hour lighting, natural relaxed expression, soft bokeh, shallow depth of field, f1.8 aperture, warm color tones.',
};
