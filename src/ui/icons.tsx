import type { ReactNode } from 'react'

const Icon = ({ children }: { children: ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

export const SearchIcon = () => <Icon><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Icon>
export const XIcon = () => <Icon><path d="M6 6l12 12M18 6 6 18" /></Icon>
export const DotsIcon = () => <Icon><path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" /></Icon>
export const PlusIcon = () => <Icon><path d="M12 5v14M5 12h14" /></Icon>
export const MinusIcon = () => <Icon><path d="M5 12h14" /></Icon>
export const BackIcon = () => <Icon><path d="M15 5l-7 7 7 7" /></Icon>
export const HomeIcon = () => <Icon><rect x="4" y="4" width="7" height="9" rx="1.5" /><rect x="13" y="4" width="7" height="5" rx="1.5" /><rect x="13" y="11" width="7" height="9" rx="1.5" /><rect x="4" y="15" width="7" height="5" rx="1.5" /></Icon>
export const OrdersIcon = () => <Icon><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" /></Icon>
export const TablesIcon = () => <Icon><path d="M3 9h18M5 9l-1 10M19 9l1 10M12 9v10" /></Icon>
export const MenuIcon = () => <Icon><path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 4-4 8h4" /></Icon>
export const SignOutIcon = () => <Icon><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" /></Icon>
export const ArrowIcon = () => <Icon><path d="M4 12h16M14 6l6 6-6 6" /></Icon>
export const ScanIcon = () => <Icon><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8h3v3H8zM13 13h3v3h-3zM14 8h2M8 14v2" /></Icon>
export const PlateIcon = () => <Icon><path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 10V7M10 7h4M6 20h12" /></Icon>
export const LeafIcon = () => <Icon><path d="M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM5 19l8-8" /></Icon>
export const WalletIcon = () => <Icon><path d="M4 7h15v12H4zM4 7l11-3v3M15 13h.01" /></Icon>
