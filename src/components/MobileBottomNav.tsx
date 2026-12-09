import React from 'react';
import { ClipboardCheck, History, FileSearch } from 'lucide-react';
import { ActiveTab, getVisibleNavTabs } from '../utils/portalLogic';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

function getTabIcon(tabId: ActiveTab) {
  switch (tabId) {
    case 'history':
      return History;
    case 'analyzer':
      return FileSearch;
    default:
      return ClipboardCheck;
  }
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const visibleTabs = getVisibleNavTabs();

  return (
    <nav
      aria-label="Navegação rápida mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-[#c5c5d3]/80 pb-safe"
    >
      <div className="grid grid-cols-3 h-full max-w-md mx-auto">
        {visibleTabs.map(({ id, mobileLabel }) => {
          const isActive = activeTab === id;
          const Icon = getTabIcon(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[44px] px-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#215aba] focus-visible:outline-inset ${
                isActive
                  ? 'text-[#00236f] font-semibold'
                  : 'text-[#444651] hover:text-[#00236f]'
              }`}
            >
              <Icon
                className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.8]'}`}
              />
              <span className="text-[11px] leading-tight mt-0.5 whitespace-nowrap">
                {mobileLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
