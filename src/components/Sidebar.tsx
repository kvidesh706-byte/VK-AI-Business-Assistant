import { useState } from 'react';
import {
  Home,
  MessageSquareText,
  Mail,
  Headset,
  Settings,
  X,
} from 'lucide-react';
import type { NavSection } from '../types';
import { PROFILE_AVATAR_URL } from '../data/sampleData';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  ownerName: string;
  businessName: string;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'chat', label: 'AI Chat', icon: MessageSquareText },
  { id: 'email', label: 'Email Assistant', icon: Mail },
  { id: 'support', label: 'Customer Support', icon: Headset },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  ownerName,
  businessName,
}: SidebarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = ownerName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const handleNavClick = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#07142B]/55 backdrop-blur-[1px] lg:hidden transition-opacity"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[264px] bg-[#0B1E3D] text-white flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 lg:static lg:z-auto shrink-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
        aria-label="Primary navigation"
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 text-left min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] rounded-md"
          >
            <svg
              width="34"
              height="34"
              viewBox="0 0 34 34"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="shrink-0"
              aria-hidden="true"
            >
              <rect width="34" height="34" rx="9" fill="#0284C7" />
              <path
                d="M9.5 11.5L13.6 22.5L17.7 11.5"
                stroke="#FFFFFF"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M20.5 11.5V22.5M20.5 17L25.5 11.5M21.8 15.6L26 22.5"
                stroke="#BAE6FD"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display font-semibold text-[15px] leading-tight text-white tracking-[-0.01em] truncate">
              VK AI Assistant
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-sky-100/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 min-h-[44px] rounded-xl text-[14px] font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${
                  isActive
                    ? 'bg-[#163361] text-white'
                    : 'text-[#C2D4EA] hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? 'text-[#38BDF8]' : 'text-[#8FA9C9]'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('settings')}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/8 transition-colors text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
          >
            {!imgError ? (
              <img
                src={PROFILE_AVATAR_URL}
                alt={ownerName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-10 h-10 rounded-full object-cover object-top shrink-0 border border-white/20"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#0284C7] text-white flex items-center justify-center text-sm font-semibold shrink-0">
                {initials || 'VK'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-white truncate">
                {ownerName || 'Videsh Kumar'}
              </div>
              <div className="text-[12px] text-[#9BB4D3] truncate">
                {businessName || 'VK Commerce Solutions'}
              </div>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}
