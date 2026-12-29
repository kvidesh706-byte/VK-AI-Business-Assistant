import { Menu, MessageSquarePlus } from 'lucide-react';
import type { NavSection } from '../types';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onQuickChat: () => void;
}

const SECTION_LABELS: Record<NavSection, string> = {
  home: 'Home',
  chat: 'AI Chat',
  email: 'Email Assistant',
  support: 'Customer Support',
  settings: 'Settings',
};

export function TopBar({
  activeSection,
  onOpenMobileMenu,
  onQuickChat,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#D6E2EF] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 -ml-2 rounded-lg text-[#102A43] hover:bg-[#EAF1F8] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <h1 className="font-display text-[17px] sm:text-[18px] font-semibold tracking-[-0.015em] text-[#0B1E3D] whitespace-nowrap truncate">
            VK AI Business Assistant
          </h1>
          <span
            className="hidden sm:inline text-[#9FB3C8] shrink-0"
            aria-hidden="true"
          >
            /
          </span>
          <span className="hidden sm:inline text-[14px] font-medium text-[#486581] whitespace-nowrap shrink-0">
            {SECTION_LABELS[activeSection]}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {activeSection !== 'chat' && (
          <button
            type="button"
            onClick={onQuickChat}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] rounded-lg bg-[#0B1E3D] hover:bg-[#122D57] text-white text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <MessageSquarePlus className="w-4 h-4 text-[#7DD3FC]" aria-hidden="true" />
            <span>Ask AI</span>
          </button>
        )}
      </div>
    </header>
  );
}
