import { Compass, Radio, User } from 'lucide-react';
import type { NavLayoutMode } from '../../library/types';

export type AppTab = 'listen' | 'explore' | 'profile';

export interface BottomNavProps {
  activeTab: AppTab;
  navMode?: NavLayoutMode;
  onChangeTab: (tab: AppTab) => void;
  upNextCount?: number;
}

interface NavItem {
  id: AppTab;
  label: string;
  Icon: typeof Radio;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'listen', label: '收听', Icon: Radio },
  { id: 'explore', label: '探索', Icon: Compass },
  { id: 'profile', label: '我的', Icon: User },
];

export function BottomNav({
  activeTab,
  navMode = 'persistent',
  onChangeTab,
  upNextCount = 0,
}: BottomNavProps) {
  // Compact mode hides the bottom bar while on ListenScreen; ListenScreen exposes
  // explicit labeled 「探索」 and 「我的」 navigation links so users never rely on gestures alone.
  if (navMode === 'compact' && activeTab === 'listen') {
    return null;
  }

  return (
    <nav className="bottom-nav" aria-label="主导航">
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const active = activeTab === id;
        const showBadge = id === 'listen' && upNextCount > 0;
        return (
          <button
            key={id}
            type="button"
            className={`bottom-nav-tab${active ? ' is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => onChangeTab(id)}
          >
            <span className="bottom-nav-icon-wrap">
              <Icon size={20} aria-hidden="true" />
              {showBadge ? (
                <span className="bottom-nav-badge" aria-label={`待播 ${upNextCount} 条`}>
                  {upNextCount > 99 ? '99+' : upNextCount}
                </span>
              ) : null}
            </span>
            <span className="bottom-nav-label">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
