import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_LOGO_URL } from '../lib/storage';
import type { RouteId } from '../types';

interface HeaderProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
}

const NAV_ITEMS: { id: RouteId; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'report', label: 'Report Damage' },
  { id: 'complaints', label: 'Complaints' },
  { id: 'track', label: 'Track Complaint' },
  { id: 'survey', label: 'Community Survey' },
  { id: 'admin', label: 'Admin' },
];

export function Header({ activeRoute, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSelect = (route: RouteId) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-[1000] bg-[#0F2744] text-white shadow-[0_2px_10px_rgba(9,26,48,0.22)]">
      <div className="mx-auto flex min-h-[68px] w-full max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex min-h-[44px] shrink-0 items-center gap-3 rounded-md text-left transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
        >
          <img
            src={BRAND_LOGO_URL}
            alt="FixMyRoad Logo"
            referrerPolicy="no-referrer"
            className="h-10 w-10 rounded-lg border border-white/20 object-cover"
          />
          <div className="flex flex-col">
            <span className="font-heading text-[1.18rem] font-extrabold leading-tight tracking-[-0.02em] text-white">
              FixMyRoad
            </span>
            <span className="hidden text-[0.72rem] tracking-[0.01em] text-[#CBD5E1] sm:block">
              Report Problems. Track Progress. Build Better Roads.
            </span>
          </div>
        </button>

        <button
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 lg:hidden"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav aria-label="Main Navigation" className="hidden items-center lg:flex">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelect(item.id)}
                    className={`inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-md px-3.5 text-[0.9rem] transition-colors ${
                      isActive
                        ? 'bg-[#3B82F6]/22 font-semibold text-white shadow-[inset_0_-2px_0_#60A5FA]'
                        : 'font-medium text-[#E2E8F0] hover:bg-[#16365D] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-white/12 bg-[#0F2744] px-4 pb-4 pt-3 shadow-[0_12px_24px_rgba(9,26,48,0.3)] sm:px-6 lg:hidden"
        >
          <ul className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelect(item.id)}
                    className={`flex min-h-[44px] w-full items-center rounded-md px-3.5 text-left text-[0.92rem] transition-colors ${
                      isActive
                        ? 'bg-[#3B82F6]/22 font-semibold text-white shadow-[inset_0_-2px_0_#60A5FA]'
                        : 'font-medium text-[#E2E8F0] hover:bg-[#16365D] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
