const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true } as const;

export const MenuIcon = () => <svg {...base}><path d="M3 8h18M3 16h18" /></svg>;
export const CloseIcon = () => <svg {...base}><path d="M6 6l12 12M6 18 18 6" /></svg>;
export const SearchIcon = () => <svg {...base}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>;
export const UserIcon = () => <svg {...base}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></svg>;
export const BagIcon = () => <svg {...base}><path d="M5 8h14l-1.4 11.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>;
export const SprayIcon = () => <svg {...base}><path d="M5 11h8v9H5zM7 11V8h4v3M7 5h4v3H7zM16 6h.01M19 4h.01M19 8h.01M16.5 9.5h.01M21 6h.01" strokeLinecap="round" /></svg>;
export const HeartIcon = ({ on = false }: { on?: boolean }) => (
  <svg {...base} fill={on ? 'currentColor' : 'none'}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.7 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.7 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z" /></svg>
);
