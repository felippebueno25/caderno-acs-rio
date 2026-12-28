import { useEffect, useState } from 'react';
import { updateProfile } from '../../db/database';
import type { ProfileConfig } from '../../types/models';

interface ProfileIdentitySectionProps {
  profile?: ProfileConfig;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export function ProfileIdentitySection({
  profile,
  onNotify,
}: ProfileIdentitySectionProps) {
  const [unitName, setUnitName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [microarea, setMicroarea] = useState('');
  const [agentName, setAgentName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setUnitName(profile.unitName);
    setTeamName(profile.teamName);
    setMicroarea(profile.microarea);
    setAgentName(profile.agentName);
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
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
      onNotify('Dados da equipe salvos.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="py-5">
      <h3 className="text-sm font-semibold text-[#0F172A]">
        Identificação da unidade e microárea
      </h3>
      <form onSubmit={handleSaveProfile} className="mt-3 space-y-3">
        <div>
          <label
            htmlFor="set-unit"
            className="block text-xs font-medium text-[#475569]"
          >
            Clínica da Família / CMS
          </label>
          <input
            id="set-unit"
            type="text"
            value={unitName}
            onChange={(e) => setUnitName(e.target.value)}
            placeholder="Ex.: CF Zilda Arns"
            className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="set-team"
              className="block text-xs font-medium text-[#475569]"
            >
              Equipe eSF
            </label>
            <input
              id="set-team"
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Equipe Sol"
              className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label
              htmlFor="set-ma"
              className="block text-xs font-medium text-[#475569]"
            >
              Microárea
            </label>
            <input
              id="set-ma"
              type="text"
              value={microarea}
              onChange={(e) => setMicroarea(e.target.value)}
              placeholder="MA 04"
              className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="set-agent"
            className="block text-xs font-medium text-[#475569]"
          >
            Nome da Agente
          </label>
          <input
            id="set-agent"
            type="text"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            placeholder="Seu nome"
            className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[44px] w-full rounded-lg border border-[#DCE2E6] bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-[#F4F5F4] disabled:opacity-50"
        >
          {saving ? 'Salvando...' : 'Salvar identificação'}
        </button>
      </form>
    </section>
  );
}
