import { useState } from 'react';
import { updateProfile } from '../db/database';
import { loadDemoMicroarea } from '../db/seedDemo';

export function OnboardingModal() {
  const [unitName, setUnitName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [microarea, setMicroarea] = useState('');
  const [agentName, setAgentName] = useState('');
  const [saving, setSaving] = useState(false);

  const handleStartClean = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateProfile({
        unitName: unitName.trim(),
        teamName: teamName.trim(),
        microarea: microarea.trim(),
        agentName: agentName.trim(),
        onboardingCompleted: true,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLoadDemo = async () => {
    try {
      setSaving(true);
      if (
        unitName.trim() ||
        teamName.trim() ||
        microarea.trim() ||
        agentName.trim()
      ) {
        await updateProfile({
          unitName: unitName.trim(),
          teamName: teamName.trim(),
          microarea: microarea.trim(),
          agentName: agentName.trim(),
        });
      }
      await loadDemoMicroarea();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F172A]/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Configuração inicial da microárea"
        className="w-full max-w-md rounded-xl border border-[#DCE2E6] bg-white p-5"
      >
        <div className="border-b border-[#DCE2E6] pb-3.5">
          <h2 className="text-lg font-bold text-[#0F172A]">
            Caderno ACS Rio
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Configure sua equipe para organizar visitas, linhas de cuidado e pendências mesmo sem internet.
          </p>
        </div>

        <form onSubmit={handleStartClean} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="onb-unit"
              className="block text-xs font-medium text-[#475569]"
            >
              Clínica da Família ou CMS (opcional)
            </label>
            <input
              id="onb-unit"
              type="text"
              value={unitName}
              onChange={(e) => setUnitName(e.target.value)}
              placeholder="Ex.: CF Zilda Arns"
              className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A] placeholder:text-[#64748B]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="onb-team"
                className="block text-xs font-medium text-[#475569]"
              >
                Equipe eSF
              </label>
              <input
                id="onb-team"
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Ex.: Equipe Sol"
                className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A] placeholder:text-[#64748B]"
              />
            </div>

            <div>
              <label
                htmlFor="onb-ma"
                className="block text-xs font-medium text-[#475569]"
              >
                Microárea
              </label>
              <input
                id="onb-ma"
                type="text"
                value={microarea}
                onChange={(e) => setMicroarea(e.target.value)}
                placeholder="Ex.: MA 04"
                className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A] placeholder:text-[#64748B]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="onb-agent"
              className="block text-xs font-medium text-[#475569]"
            >
              Seu nome (opcional)
            </label>
            <input
              id="onb-agent"
              type="text"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              placeholder="Como prefere ser chamada"
              className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A] placeholder:text-[#64748B]"
            />
          </div>

          <p className="rounded-lg bg-[#F4F5F4] p-3 text-xs text-[#475569]">
            Todos os dados ficam salvos apenas neste aparelho. Gere um backup com senha em Ajustes periodicamente.
          </p>

          <div className="space-y-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="flex h-12 w-full items-center justify-center rounded-lg bg-[#0B5C6B] px-4 text-sm font-semibold text-white hover:bg-[#084753] disabled:opacity-50"
            >
              Começar com microárea limpa
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleLoadDemo}
              className="flex h-12 w-full items-center justify-center rounded-lg border border-[#DCE2E6] bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-[#F4F5F4] disabled:opacity-50"
            >
              Carregar microárea de exemplo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
