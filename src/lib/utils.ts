export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | Record<string, boolean | null | undefined>;

function toVal(mix: ClassValue): string {
  if (!mix) return '';
  if (typeof mix === 'string' || typeof mix === 'number') return String(mix);
  if (Array.isArray(mix)) {
    let out = '';
    for (const item of mix) {
      const part = toVal(item);
      if (part) out += (out ? ' ' : '') + part;
    }
    return out;
  }
  if (typeof mix === 'object') {
    let out = '';
    for (const key in mix) {
      if (mix[key]) out += (out ? ' ' : '') + key;
    }
    return out;
  }
  return '';
}

export function cn(...inputs: ClassValue[]): string {
  let result = '';
  for (const input of inputs) {
    const part = toVal(input);
    if (part) result += (result ? ' ' : '') + part;
  }
  return result;
}
