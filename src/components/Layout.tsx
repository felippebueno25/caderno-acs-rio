import type { ReactNode } from 'react';
import {
  CalendarCheck2,
  ClipboardList,
  Home,
  Lock,
  Settings,
} from 'lucide-react';
import type { ProfileConfig } from '../types/models';

export type AppTab = 'hoje' | 'microarea' | 'pendencias' | 'ajustes';

interface LayoutProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  profile?: ProfileConfig;
  overdueCount: number;
  pendingTasksCount: number;
  onLockNow?: () => void;
  onClearDemo?: () => void;
  children: ReactNode;
}

export function Layout({
  activeTab,
  onSelectTab,
  profile,
  overdueCount,
  pendingTasksCount,
  onLockNow,
  onClearDemo,
  children,
}: LayoutProps) {
  const unitLabel = profile?.unitName?.trim() || 'Caderno ACS Rio';
  const subLabel = [profile?.microarea?.trim(), profile?.teamName?.trim()]
    .filter(Boolean)
    .join(', ');

  const navItems: {
    id: Exclude<AppTab, 'ajustes'>;
    label: string;
    icon: typeof CalendarCheck2;
    badge?: number;
  }[] = [
    {
      id: 'hoje',
      label: 'Hoje',
      icon: CalendarCheck2,
      badge: overdueCount > 0 ? overdueCount : undefined,
    },
    {
      id: 'microarea',
      label: 'Microárea',
      icon: Home,
    },
    {
      id: 'pendencias',
      label: 'Pendências',
      icon: ClipboardList,
      badge: pendingTasksCount > 0 ? pendingTasksCount : undefined,
    },
  ];

  const isSettingsActive = activeTab === 'ajustes';

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-white sm:border-x sm:border-[#DCE2E6]">
      <header className="sticky top-0 z-30 border-b border-[#DCE2E6] bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="truncate text-[17px] font-semibold tracking-tight text-[#0F172A] leading-tight">
              {unitLabel}
            </h1>
            <p className="mt-0.5 truncate text-xs text-[#475569]">
              {subLabel || 'Salvo neste aparelho'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {profile?.pinEnabled && onLockNow && (
              <button
                type="button"
                onClick={onLockNow}
                aria-label="Bloquear aplicativo"
                title="Bloquear aplicativo"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F4F5F4] hover:text-[#0F172A] active:bg-[#E2E8F0]"
              >
                <Lock className="h-[18px] w-[18px]" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectTab(isSettingsActive ? 'hoje' : 'ajustes')}
              aria-label="Ajustes"
              aria-current={isSettingsActive ? 'page' : undefined}
              title="Ajustes"
              className={`flex h-11 w-11 items-center justify-center rounded-lg transition-colors ${
                isSettingsActive
                  ? 'bg-[#E6F3F5] text-[#0B5C6B]'
                  : 'text-[#475569] hover:bg-[#F4F5F4] hover:text-[#0F172A] active:bg-[#E2E8F0]'
              }`}
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {profile?.isDemoLoaded && onClearDemo && (
        <div className="flex items-center justify-between gap-3 border-b border-[#DCE2E6] bg-[#F4F5F4] px-4 py-2 text-xs text-[#0F172A]">
          <span className="font-medium">
            Modo demonstração ativo com domicílios de exemplo.
          </span>
          <button
            type="button"
            onClick={onClearDemo}
            className="shrink-0 font-semibold text-[#0B5C6B] hover:underline"
          >
            Limpar exemplo
          </button>
        </div>
      )}

      <main className="flex-1 px-4 pt-4 pb-24">{children}</main>

      <nav
        aria-label="Navegação principal"
        className="fixed right-0 bottom-0 left-0 z-30 mx-auto max-w-xl border-t border-[#DCE2E6] bg-white pb-safe"
      >
        <div className="grid grid-cols-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'font-semibold text-[#0B5C6B]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 right-6 left-6 h-[2px] bg-[#0B5C6B]" />
                )}
                <div className="relative">
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.75} />
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="tabular-nums absolute -top-1.5 -right-3 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B91C1C] px-1 text-[10px] font-bold text-white">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
