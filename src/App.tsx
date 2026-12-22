import { useEffect, useState } from 'react';
import { getOrCreateProfile } from './db/database';
import { clearDemoMicroarea } from './db/seedDemo';
import { useAcsData } from './hooks/useAcsData';
import type { Household, HouseholdSummary, Task } from './types/models';
import { HouseholdFormSheet } from './components/HouseholdFormSheet';
import { Layout, type AppTab } from './components/Layout';
import { OnboardingModal } from './components/OnboardingModal';
import { PinLockScreen } from './components/PinLockScreen';
import { QuickVisitSheet } from './components/QuickVisitSheet';
import { TaskFormSheet } from './components/TaskFormSheet';
import { HouseholdDetailPage } from './pages/HouseholdDetailPage';
import { MicroareaPage } from './pages/MicroareaPage';
import {
  SettingsPage,
  type BeforeInstallPromptEvent,
} from './pages/SettingsPage';
import { TasksPage } from './pages/TasksPage';
import { TodayPage } from './pages/TodayPage';

export function App() {
  const data = useAcsData();
  const [activeTab, setActiveTab] = useState<AppTab>('hoje');
  const [selectedHouseholdId, setSelectedHouseholdId] = useState<string | null>(
    null,
  );

  // PIN lock state: starts locked until profile loads and confirms whether PIN is enabled
  const [unlockedSession, setUnlockedSession] = useState(false);

  // Sheets state
  const [quickVisitTarget, setQuickVisitTarget] =
    useState<HouseholdSummary | null>(null);
  const [householdFormOpen, setHouseholdFormOpen] = useState(false);
  const [editingHousehold, setEditingHousehold] = useState<
    Household | undefined
  >(undefined);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [taskDefaultHouseholdId, setTaskDefaultHouseholdId] = useState<
    string | undefined
  >(undefined);

  // Toast feedback
  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'error';
  } | null>(null);

  // PWA install prompt
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    getOrCreateProfile();
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const notify = (message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3500);
  };

  if (data.isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F4F6F8] text-sm font-semibold text-slate-700">
        Abrindo Caderno ACS Rio...
      </div>
    );
  }

  const profile = data.profile;

  if (profile?.pinEnabled && !unlockedSession) {
    return (
      <PinLockScreen
        profile={profile}
        onUnlocked={() => setUnlockedSession(true)}
      />
    );
  }

  const selectedSummary = selectedHouseholdId
    ? data.summaryById.get(selectedHouseholdId)
    : undefined;

  const handleSelectTab = (tab: AppTab) => {
    setSelectedHouseholdId(null);
    setActiveTab(tab);
  };

  const handleOpenNewHousehold = () => {
    setEditingHousehold(undefined);
    setHouseholdFormOpen(true);
  };

  const handleOpenNewTask = (forHouseholdId?: string) => {
    setEditingTask(undefined);
    setTaskDefaultHouseholdId(forHouseholdId);
    setTaskFormOpen(true);
  };

  return (
    <>
      {profile && !profile.onboardingCompleted && <OnboardingModal />}

      <Layout
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        profile={profile}
        overdueCount={data.overdueCount}
        pendingTasksCount={data.pendingTasks.length}
        onLockNow={
          profile?.pinEnabled ? () => setUnlockedSession(false) : undefined
        }
        onClearDemo={
          profile?.isDemoLoaded
            ? async () => {
                await clearDemoMicroarea();
                setSelectedHouseholdId(null);
                notify('Dados de exemplo removidos.');
              }
            : undefined
        }
      >
        {toast && (
          <div
            role="status"
            className={`mb-3.5 rounded-xl border px-3.5 py-2.5 text-sm font-bold ${
              toast.tone === 'error'
                ? 'border-red-300 bg-red-50 text-red-950'
                : 'border-emerald-300 bg-emerald-50 text-emerald-950'
            }`}
          >
            {toast.message}
          </div>
        )}

        {selectedSummary ? (
          <HouseholdDetailPage
            summary={selectedSummary}
            householdVisits={data.visits.filter(
              (v) => v.householdId === selectedSummary.household.id,
            )}
            householdTasks={data.tasks.filter(
              (t) => t.householdId === selectedSummary.household.id,
            )}
            onBack={() => setSelectedHouseholdId(null)}
            onQuickVisit={(s) => setQuickVisitTarget(s)}
            onEditHousehold={() => {
              setEditingHousehold(selectedSummary.household);
              setHouseholdFormOpen(true);
            }}
            onNewTaskForHousehold={() =>
              handleOpenNewTask(selectedSummary.household.id)
            }
          />
        ) : activeTab === 'hoje' ? (
          <TodayPage
            summaries={data.summaries}
            summaryById={data.summaryById}
            overdueCount={data.overdueCount}
            dueSoonCount={data.dueSoonCount}
            visitsThisMonthCount={data.visitsThisMonthCount}
            pendingTasks={data.pendingTasks}
            onOpenHousehold={(id) => setSelectedHouseholdId(id)}
            onQuickVisit={(s) => setQuickVisitTarget(s)}
            onNewHousehold={handleOpenNewHousehold}
            onNewTask={() => handleOpenNewTask()}
            onGoToMicroarea={() => handleSelectTab('microarea')}
            onGoToTasks={() => handleSelectTab('pendencias')}
          />
        ) : activeTab === 'microarea' ? (
          <MicroareaPage
            summaries={data.summaries}
            onOpenHousehold={(id) => setSelectedHouseholdId(id)}
            onQuickVisit={(s) => setQuickVisitTarget(s)}
            onNewHousehold={handleOpenNewHousehold}
          />
        ) : activeTab === 'pendencias' ? (
          <TasksPage
            pendingTasks={data.pendingTasks}
            completedTasks={data.completedTasks}
            summaryById={data.summaryById}
            residents={data.residents}
            onNewTask={() => handleOpenNewTask()}
            onEditTask={(task) => {
              setEditingTask(task);
              setTaskDefaultHouseholdId(undefined);
              setTaskFormOpen(true);
            }}
            onOpenHousehold={(id) => setSelectedHouseholdId(id)}
          />
        ) : (
          <SettingsPage
            profile={profile}
            installPrompt={installPrompt}
            onTriggerInstall={async () => {
              if (!installPrompt) return;
              await installPrompt.prompt();
              setInstallPrompt(null);
            }}
            onNotify={notify}
          />
        )}
      </Layout>

      <QuickVisitSheet
        summary={quickVisitTarget}
        onClose={() => setQuickVisitTarget(null)}
        onSaved={() => notify('Visita registrada.')}
      />

      <HouseholdFormSheet
        open={householdFormOpen}
        onClose={() => setHouseholdFormOpen(false)}
        existing={editingHousehold}
        knownSectors={data.knownSectors}
        onSaved={(saved) => {
          notify(
            editingHousehold ? 'Domicílio atualizado.' : 'Domicílio cadastrado.',
          );
          if (!editingHousehold) {
            setSelectedHouseholdId(saved.id);
          }
        }}
      />

      <TaskFormSheet
        open={taskFormOpen}
        onClose={() => setTaskFormOpen(false)}
        households={data.households}
        residents={data.residents}
        defaultHouseholdId={taskDefaultHouseholdId}
        existing={editingTask}
        onSaved={() =>
          notify(editingTask ? 'Pendência atualizada.' : 'Pendência criada.')
        }
      />
    </>
  );
}
