import React from 'react';
import { ActiveTab, getVisibleNavTabs } from '../utils/portalLogic';
import { FaetecLogo } from './FaetecLogo';

export type { ActiveTab };

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onRespondNow: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onRespondNow,
}) => {
  const navItems = getVisibleNavTabs();

  return (
    <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 backdrop-blur-md border-b border-[#c5c5d3]/80">
      <div className="max-w-6xl mx-auto h-full px-3 sm:px-4 md:px-6 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: FAETEC Logo */}
        <a
          href="#top"
          aria-label="FAETEC — Página inicial da Autoavaliação FAETERJ-Rio"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('forms');
          }}
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#215aba] focus-visible:outline-offset-2 rounded-lg"
        >
          <FaetecLogo variant="color" size="sm" />
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`text-sm font-medium py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-[#215aba] focus-visible:outline-offset-4 ${
                  isActive
                    ? 'text-[#00236f] border-[#00236f] font-semibold'
                    : 'text-[#444651] border-transparent hover:text-[#00236f] hover:border-[#c5c5d3]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (no Google login) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onRespondNow}
            className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#00236f] text-white text-xs sm:text-sm font-semibold hover:bg-[#1e3a8a] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#215aba] focus-visible:outline-offset-2"
          >
            <span className="sm:hidden">Formulários</span>
            <span className="hidden sm:inline">Responder Pesquisa</span>
          </button>
        </div>
      </div>
    </header>
  );
};
