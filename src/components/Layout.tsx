import type { ReactNode } from 'react';
import {
  CalendarCheck2,
  ClipboardList,
  Home,
  Lock,
  Settings,
  ShieldCheck,
  Sparkles,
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
    .join(' — ');

  const navItems: {
    id: AppTab;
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
    {
      id: 'ajustes',
      label: 'Ajustes',
      icon: Settings,
    },
  ];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-[#F4F6F8] sm:border-x sm:border-slate-300 sm:shadow-sm">
      <header className="sticky top-0 z-30 border-b border-[#084753] bg-[#0B5C6B] px-4 py-3 text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold leading-tight">
              {unitLabel}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[#D5EEF2]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {subLabel ? `${subLabel} (salvo neste aparelho)` : 'Dados salvos apenas neste aparelho'}
              </span>
            </p>
          </div>

          {profile?.pinEnabled && onLockNow && (
            <button
              type="button"
              onClick={onLockNow}
              title="Bloquear tela agora"
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20 active:bg-white/25"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Bloquear</span>
            </button>
          )}
        </div>
      </header>

      {profile?.isDemoLoaded && onClearDemo && (
        <div className="flex items-center justify-between gap-2 border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-950">
          <div className="flex items-center gap-1.5 font-medium">
            <Sparkles className="h-4 w-4 shrink-0 text-amber-700" />
            <span>Modo demonstração ativo com famílias de exemplo.</span>
          </div>
          <button
            type="button"
            onClick={onClearDemo}
            className="shrink-0 rounded-md border border-amber-400 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
          >
            Limpar exemplo
          </button>
        </div>
      )}

      <main className="flex-1 px-3.5 pt-3.5 pb-24">{children}</main>

      <nav
        aria-label="Navegação principal"
        className="fixed right-0 bottom-0 left-0 z-30 mx-auto max-w-xl border-t border-slate-300 bg-white pb-safe"
      >
        <div className="grid grid-cols-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-1 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#E6F3F5] text-[#0B5C6B]'
                    : 'text-slate-600 hover:bg-slate-50 active:bg-slate-100'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 right-3 left-3 h-0.5 rounded-b bg-[#0B5C6B]" />
                )}
                <div className="relative">
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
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
