/**
 * Photos are named after the perfume. Browsers and the image cache keep a photo by its name for a long time,
 * so a replaced photo gets a new file name here instead of overwriting the old one.
 */
const RENAMED: Record<string, string> = { 'dg-the-one-men': 'dg-the-one-edp' };
export const fileOf = (slug: string) => RENAMED[slug] ?? slug;
