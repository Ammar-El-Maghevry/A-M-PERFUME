/** Orders sent from this device. The shop itself receives them on WhatsApp. */
export interface SentOrder {
  number: string;
  at: number;
  total: number;
  items: { id: number; quantity: number }[];
}

const KEY = 'am-orders';

export function sentOrders(): SentOrder[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
}

export function rememberOrder(order: SentOrder) {
  try { localStorage.setItem(KEY, JSON.stringify([order, ...sentOrders()].slice(0, 20))); } catch { /* storage unavailable */ }
}
