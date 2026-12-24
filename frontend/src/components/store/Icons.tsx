const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true } as const;

export const MenuIcon = () => <svg {...base}><path d="M3 8h18M3 16h18" /></svg>;
export const CloseIcon = () => <svg {...base}><path d="M6 6l12 12M6 18 18 6" /></svg>;
export const TrashIcon = () => <svg {...base}><path d="M4 7h16M9 7V4.500h6V7M6.500 7l.8 13h9.400l.8-13M10 11v5.500M14 11v5.500" /></svg>;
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
/** The TikTok note in the colour of the text around it, not in TikTok's own colours. */
export const TikTokIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>
);
