const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true } as const;

export const MenuIcon = () => <svg {...base}><path d="M3 8h18M3 16h18" /></svg>;
export const CloseIcon = () => <svg {...base}><path d="M6 6l12 12M6 18 18 6" /></svg>;
export const GlobeIcon = () => <svg {...base}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5.300 5 12.700 0 18M12 3c-5 5.300-5 12.700 0 18" /></svg>;
export const SearchIcon = () => <svg {...base}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>;
export const BagIcon = () => <svg {...base}><path d="M5 8h14l-1.4 11.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>;
export const HeartIcon = ({ on = false }: { on?: boolean }) => (
  <svg {...base} fill={on ? 'currentColor' : 'none'}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.7 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.7 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z" /></svg>
);
export const HomeIcon = () => <svg {...base}><path d="M4 11.500 12 4l8 7.500V20h-5.500v-5.500h-5V20H4z" /></svg>;
export const PerfumeIcon = () => <svg {...base}><path d="M10 3h4v3.500h-4zM8.500 6.500h7v2.500h-7zM8 9h8a2.500 2.500 0 0 1 2.500 2.500V19a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-7.500A2.500 2.500 0 0 1 8 9zM5.500 14h13" /></svg>;
export const PauseIcon = () => <svg {...base}><path d="M9 6v12M15 6v12" /></svg>;
export const PlayIcon = () => <svg {...base} fill="currentColor"><path d="M8 6l10 6-10 6z" /></svg>;
export const ChevronIcon = () => <svg {...base}><path d="m7 10 5 5 5-5" /></svg>;
export const CheckIcon = () => <svg {...base}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
export const CopyIcon = () => <svg {...base}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h8" /></svg>;
export const PinIcon = () => <svg {...base}><path d="M12 21c4.5-4.7 7-8.300 7-11.200A7 7 0 0 0 5 9.800C5 12.700 7.500 16.300 12 21z" /><circle cx="12" cy="10" r="2.500" /></svg>;
export const ImageIcon = () => <svg {...base}><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.500" cy="9.500" r="1.500" /><path d="m4 18 5.500-5.500L13 16l3-3 4.500 4.500" /></svg>;
/** Green, as on the logo. The only colour in the shop besides black and cream. */
export const WhatsAppIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path fill="#45ac56" d="M12 2a10 10 0 0 0-8.600 15L2 22l5.200-1.400A10 10 0 1 0 12 2z" /><path fill="#fff" d="M8.600 6.900c-.2-.5-.4-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.300-1 1-1 2.400s1 2.800 1.200 3c.1.200 2 3.100 4.900 4.200 2.400.9 2.900.8 3.400.7.5 0 1.700-.7 1.900-1.300.2-.7.2-1.200.2-1.300-.1-.1-.3-.2-.6-.4l-1.900-.9c-.3-.1-.5-.1-.7.1l-.8 1.100c-.2.2-.3.2-.6.1-.3-.2-1.200-.5-2.300-1.400-.9-.8-1.400-1.700-1.600-2-.2-.3 0-.5.1-.6l.5-.5.3-.5c.1-.2 0-.4 0-.5z" /></svg>
);
