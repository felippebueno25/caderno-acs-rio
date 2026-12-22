import { useState } from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';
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
    setSaving(true);
    await updateProfile({
      unitName: unitName.trim(),
      teamName: teamName.trim(),
      microarea: microarea.trim(),
      agentName: agentName.trim(),
      onboardingCompleted: true,
    });
    setSaving(false);
  };

  const handleLoadDemo = async () => {
    setSaving(true);
    if (unitName.trim() || teamName.trim() || microarea.trim() || agentName.trim()) {
      await updateProfile({
        unitName: unitName.trim(),
        teamName: teamName.trim(),
        microarea: microarea.trim(),
        agentName: agentName.trim(),
      });
    }
    await loadDemoMicroarea();
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/65 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Configuração inicial da microárea"
        className="w-full max-w-md rounded-2xl border border-slate-300 bg-white p-5 shadow-2xl"
      >
        <div className="border-b border-slate-200 pb-3.5">
          <h2 className="text-xl font-bold text-slate-900">
            Bem-vinda ao Caderno ACS Rio
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Configure sua equipe para organizar visitas, linhas de cuidado e busca ativa mesmo sem sinal de internet.
          </p>
        </div>

        <form onSubmit={handleStartClean} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="onb-unit"
              className="block text-sm font-semibold text-slate-800"
            >
              Clínica da Família ou CMS (opcional)
            </label>
            <input
              id="onb-unit"
              type="text"
              value={unitName}
              onChange={(e) => setUnitName(e.target.value)}
              placeholder="Ex.: CF Zilda Arns"
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="onb-team"
                className="block text-sm font-semibold text-slate-800"
              >
                Equipe eSF
              </label>
              <input
                id="onb-team"
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Ex.: Equipe Sol"
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div>
              <label
                htmlFor="onb-ma"
                className="block text-sm font-semibold text-slate-800"
              >
                Microárea
              </label>
              <input
                id="onb-ma"
                type="text"
                value={microarea}
                onChange={(e) => setMicroarea(e.target.value)}
                placeholder="Ex.: MA 04"
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="onb-agent"
              className="block text-sm font-semibold text-slate-800"
            >
              Seu nome (opcional)
            </label>
            <input
              id="onb-agent"
              type="text"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              placeholder="Como prefere ser chamada"
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5C6B]" />
            <span>
              <strong>Privacidade LGPD:</strong> nenhum dado sai do seu celular. Lembre-se de gerar um backup com senha na aba Ajustes periodicamente.
            </span>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex h-12 w-full items-center justify-center rounded-xl bg-[#0B5C6B] px-4 text-base font-bold text-white hover:bg-[#084753] disabled:opacity-50"
            >
              Começar com microárea limpa
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleLoadDemo}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-amber-600" />
              <span>Carregar microárea de exemplo para testar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
