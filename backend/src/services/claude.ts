import Anthropic from '@anthropic-ai/sdk';

let _client: Anthropic | null = null;

export function getClient(): Anthropic {
  if (!_client) {
    _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return _client;
}

export function buildImageBlock(base64: string, mimeType: string): Anthropic.ImageBlockParam {
  // Strip the data URI prefix if present
  const data = base64.includes(',') ? base64.split(',')[1] : base64;
  return {
    type: 'image',
    source: {
      type: 'base64',
      media_type: mimeType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
      data,
    },
  };
}
