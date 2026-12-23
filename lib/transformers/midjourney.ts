export function transformMidjourney(data: Record<string, any>): string {
  const parts: string[] = [];
  const version = Number(data.v) || 0;
  const imageUrl = typeof data.image_prompt === 'string' ? data.image_prompt.trim() : '';

  if (data.subject) parts.push(data.subject);
  if (data.style) parts.push(data.style);
  if (data.mood) parts.push(data.mood);
  if (data.lighting) parts.push(data.lighting);
  if (data.camera) parts.push(data.camera);

  // Midjourney renders the words found inside double quotes.
  // One quoted block per line: a raw line break would split the prompt.
  const textLines = typeof data.on_screen_text === 'string'
    ? data.on_screen_text.replace(/["“”]/g, '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    : [];
  if (textLines.length > 0) {
    parts.push(`with the text ${textLines.map((line) => `"${line}"`).join(', ')}`);
  }

  // Image URLs go first, separated by a space: a trailing comma becomes part of the URL.
  let prompt = [imageUrl, parts.map((part) => String(part).trim().replace(/[.,;\s]+$/, '')).filter(Boolean).join(', ')].filter(Boolean).join(' ');

  const params: string[] = [];

  if (data.ar) {
    params.push(`--ar ${data.ar}`);
  }

  if (data.v) {
    params.push(`--v ${data.v}`);
  }

  if (data.stylize !== undefined && data.stylize !== 100) {
    params.push(`--stylize ${data.stylize}`);
  }

  if (data.chaos !== undefined && data.chaos > 0) {
    params.push(`--chaos ${data.chaos}`);
  }

  if (data.seed) {
    params.push(`--seed ${data.seed}`);
  }

  if (data.sref) {
    params.push(`--sref ${data.sref}`);
  }

  if (imageUrl && data.iw !== undefined && data.iw !== 1) {
    params.push(`--iw ${data.iw}`);
  }

  // Version-specific flags: Midjourney rejects them on versions that do not support them.
  if (data.hd_mode && version >= 8) {
    params.push('--hd');
  }

  if (data.thinking && version === 9) {
    params.push('--thinking');
  }

  if (data.tile === 'both') {
    params.push('--tile');
  } else if ((data.tile === 'x' || data.tile === 'y') && version === 9) {
    params.push(`--tile ${data.tile}`);
  }

  if (data.negative) {
    params.push(`--no ${data.negative}`);
  }

  if (params.length > 0) {
    prompt += ' ' + params.join(' ');
  }

  return prompt
    ? prompt
    : '[empty]';
}