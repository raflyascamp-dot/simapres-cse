import React from 'react';
import { TAG_SHAPE_SM } from '../../utils/helpers';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badgeCount?: number;
}

interface DashboardShellProps {
  roleLabel: string;
  userTitle: string;
  userSubtitle: React.ReactNode;
  navItems: SidebarNavItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  roleLabel,
  userTitle,
  userSubtitle,
  navItems,
  activeTab,
  onTabChange,
  headerActions,
  children,
}) => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Navigation (Desktop) & Top Nav Pills (Mobile/Tablet) */}
        <aside className="lg:col-span-3">
          <div className="sticky top-20 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
            {/* Deep Sapphire Sidebar Identity Card */}
            <div className="bg-[#072B82] p-5 text-white">
              <span
                className={`inline-block bg-[#2DD4BF] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#072B82] ${TAG_SHAPE_SM}`}
              >
                {roleLabel}
              </span>
              <h2 className="mt-2 text-base font-extrabold leading-snug">{userTitle}</h2>
              {typeof userSubtitle === 'string' ? (
                <p className="mt-0.5 text-xs text-blue-100">{userSubtitle}</p>
              ) : (
                userSubtitle
              )}
            </div>

            <nav aria-label={`Menu ${roleLabel}`} className="p-2.5">
              <div className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col">
                {navItems.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onTabChange(item.id)}
                      className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all sm:text-sm ${
                        active
                          ? 'bg-[#0B46C6] text-white shadow-xs'
                          : 'text-slate-600 hover:bg-[#F4F7FC] hover:text-[#0B46C6]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {item.icon}
                        <span>{item.label}</span>
                      </span>
                      {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                        <span
                          className={`px-2 py-0.5 text-[11px] font-extrabold ${TAG_SHAPE_SM} ${
                            active
                              ? 'bg-[#2DD4BF] text-[#072B82]'
                              : 'bg-[#BE123C] text-white'
                          }`}
                        >
                          {item.badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 space-y-6 lg:col-span-9">
          {headerActions && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xs">
              {headerActions}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};
