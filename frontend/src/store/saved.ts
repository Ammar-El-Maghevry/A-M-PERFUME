/** Reads the list a store kept on the phone. It can be old or edited there, so anything that is not a list counts as empty. */
export function savedList(saved: unknown, key: string): unknown[] {
  const list = (saved as Record<string, unknown> | null | undefined)?.[key];
  return Array.isArray(list) ? list : [];
}

export const isId = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) > 0;

/** Perfume ids, each once. */
export const savedIds = (saved: unknown, max: number): number[] => [...new Set(savedList(saved, 'ids').filter(isId))].slice(0, max);
