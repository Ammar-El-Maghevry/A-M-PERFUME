/** Orders sent from this device. The shop itself receives them on WhatsApp. */
export interface SentOrder {
  number: string;
  at: number;
  total: number;
  items: { id: number; quantity: number }[];
}

const KEY = 'am-orders';
const KEPT = 20;

const isCount = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) > 0;

/** What the phone kept can be old, cut short or edited, so only whole orders come back. */
function readOrder(value: unknown): SentOrder[] {
  const o = value as Partial<SentOrder> | null;
  if (typeof o?.number !== 'string' || !/^AM-\d{6}-[A-Z0-9]{4,8}$/.test(o.number)) return [];
  // The last day a Date can hold.
  if (!isCount(o.at) || o.at > 8.64e15 || !isCount(o.total) || !Array.isArray(o.items)) return [];
  const items = o.items.flatMap((i) => (isCount(i?.id) && isCount(i.quantity) ? [{ id: i.id, quantity: i.quantity }] : []));
  return [{ number: o.number, at: o.at, total: o.total, items }];
}

export function sentOrders(): SentOrder[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    const orders = saved.flatMap(readOrder);
    return orders.filter((o, i) => orders.findIndex((x) => x.number === o.number) === i).slice(0, KEPT);
  } catch { return []; }
}

export function rememberOrder(order: SentOrder) {
  try { localStorage.setItem(KEY, JSON.stringify([order, ...sentOrders()].slice(0, KEPT))); } catch { /* storage unavailable */ }
}
