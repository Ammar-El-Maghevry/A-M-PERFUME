/** Records a security event without personal data or secrets. */
export function securityLog(event: string, fields: Record<string, string | number | boolean> = {}): void {
  console.warn(JSON.stringify({ kind: 'security', event, ...fields }));
}
