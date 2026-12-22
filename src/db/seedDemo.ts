import { todayDateString } from '../domain/visitSchedule';
import type { Household, Resident, Task, Visit } from '../types/models';
import { db, getOrCreateProfile, type AcsDatabase } from './database';

function daysAgoStr(daysAgo: number, baseDate: Date = new Date()): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  d.setDate(d.getDate() - daysAgo);
  return todayDateString(d);
}

function daysAheadStr(daysAhead: number, baseDate: Date = new Date()): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  d.setDate(d.getDate() + daysAhead);
  return todayDateString(d);
}

export async function loadDemoMicroarea(
  database: AcsDatabase = db,
  referenceDate: Date = new Date(),
): Promise<void> {
  const nowIso = referenceDate.toISOString();

  const households: Household[] = [
    {
      id: 'demo-hh-1',
      sector: 'Beco da Esperança',
      addressNumber: 'Casa 12',
      referencePoint: 'Próximo à escadaria azul',
      familyName: 'Família Carla & Marcos',
      phone: '21998761234',
      notes: 'Portão de alumínio, chamar no 2º andar.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-hh-2',
      sector: 'Beco da Esperança',
      addressNumber: 'Casa 28',
      referencePoint: 'Em frente à mercearia do Seu Luiz',
      familyName: 'Família Sr. Jorge',
      phone: '21991234567',
      notes: 'Costuma estar em casa antes das 10h.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-hh-3',
      sector: 'Rua Santa Luzia',
      addressNumber: '104 — Fundos',
      referencePoint: 'Corredor lateral direito',
      familyName: 'Família Dona Neuza',
      phone: '21987654321',
      notes: 'Filha Luciana atende durante a tarde.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-hh-4',
      sector: 'Rua Santa Luzia',
      addressNumber: '58',
      referencePoint: 'Sobrado amarelo',
      familyName: 'Família Seu Antônio',
      phone: '21988887766',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-hh-5',
      sector: 'Conjunto Carioca — Bloco B',
      addressNumber: 'Apto 203',
      referencePoint: 'Entrada lateral pelo pátio',
      familyName: 'Família Juliana',
      phone: '21997776655',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-hh-6',
      sector: 'Conjunto Carioca — Bloco B',
      addressNumber: 'Apto 101',
      referencePoint: 'Térreo',
      familyName: 'Família Roberto',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const residents: Resident[] = [
    {
      id: 'demo-res-1',
      householdId: 'demo-hh-1',
      name: 'Carla Cristina de Souza',
      nickname: 'Carla',
      birthDate: '1998-05-14',
      phone: '21998761234',
      cns: '700401928374651',
      vitacareId: 'CF-40291',
      careLines: ['gestante'],
      notes: '32 semanas de gestação. Pré-natal com Enf. Camila.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-res-2',
      householdId: 'demo-hh-1',
      name: 'Enzo Gabriel de Souza',
      birthDate: daysAgoStr(460, referenceDate),
      cns: '700509182736450',
      vitacareId: 'CF-48102',
      careLines: ['crianca_menor_2'],
      notes: 'Acompanhar caderneta vacinal de 15 meses.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-res-3',
      householdId: 'demo-hh-2',
      name: 'Jorge Amaro da Silva',
      nickname: 'Seu Jorge',
      birthDate: '1958-09-03',
      phone: '21991234567',
      cns: '700109283746112',
      vitacareId: 'CF-11820',
      careLines: ['tuberculose', 'diabetes'],
      notes: 'Em 3º mês de TDO. Conferir adesão diária e glicemia.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-res-4',
      householdId: 'demo-hh-3',
      name: 'Neuza Ferreira Lima',
      nickname: 'Dona Neuza',
      birthDate: '1946-02-20',
      cns: '700802345612990',
      vitacareId: 'CF-08412',
      careLines: ['acamado', 'hipertensao', 'idoso_fragil'],
      notes: 'Restrita ao leito pós-AVC. Solicitar visita médica domiciliar quando necessário.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-res-5',
      householdId: 'demo-hh-4',
      name: 'Antônio Carlos Ribeiro',
      nickname: 'Seu Antônio',
      birthDate: '1961-11-11',
      phone: '21988887766',
      vitacareId: 'CF-19340',
      careLines: ['hipertensao', 'diabetes'],
      notes: 'Retirada mensal de losartana e metformina na farmácia da CF.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-res-6',
      householdId: 'demo-hh-5',
      name: 'Juliana Martins Rocha',
      birthDate: '2002-07-19',
      phone: '21997776655',
      vitacareId: 'CF-39014',
      careLines: ['puerpera'],
      notes: 'Parto normal há 28 dias. Amamentação exclusiva.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-res-7',
      householdId: 'demo-hh-5',
      name: 'Sofia Martins Rocha',
      birthDate: daysAgoStr(28, referenceDate),
      careLines: ['crianca_menor_2'],
      notes: 'Teste do pezinho realizado; verificar BCG.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-res-8',
      householdId: 'demo-hh-6',
      name: 'Roberto Nascimento',
      birthDate: '1980-04-08',
      vitacareId: 'CF-27551',
      careLines: ['saude_mental'],
      notes: 'Acompanhamento conjunto com CAPS.',
      active: true,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const visits: Visit[] = [
    {
      id: 'demo-vis-1',
      householdId: 'demo-hh-1',
      date: daysAgoStr(19, referenceDate),
      status: 'realizada',
      reason: 'prioridade',
      notes: 'Verificado cartão da gestante; PA 110x70.',
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: 'demo-vis-2',
      householdId: 'demo-hh-2',
      date: daysAgoStr(18, referenceDate),
      status: 'realizada',
      reason: 'prioridade',
      notes: 'Entregue cartela TDO da quinzena.',
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: 'demo-vis-2b',
      householdId: 'demo-hh-2',
      date: daysAgoStr(2, referenceDate),
      status: 'ausente',
      reason: 'busca_ativa',
      notes: 'Portão trancado às 11h30, vizinho informou que saiu cedo.',
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: 'demo-vis-3',
      householdId: 'demo-hh-3',
      date: daysAgoStr(12, referenceDate),
      status: 'realizada',
      reason: 'prioridade',
      notes: 'Sem lesão por pressão, receitas em dia.',
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: 'demo-vis-4',
      householdId: 'demo-hh-4',
      date: daysAgoStr(36, referenceDate),
      status: 'realizada',
      reason: 'rotina',
      notes: 'Orientado sobre retorno semestral Hiperdia.',
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: 'demo-vis-5',
      householdId: 'demo-hh-5',
      date: daysAgoStr(5, referenceDate),
      status: 'realizada',
      reason: 'prioridade',
      notes: 'Visita puerperal realizada, boa pega na amamentação.',
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: 'demo-vis-6',
      householdId: 'demo-hh-6',
      date: daysAgoStr(14, referenceDate),
      status: 'realizada',
      reason: 'rotina',
      notes: 'Estável, consulta agendada para próximo mês.',
      isDemo: true,
      createdAt: nowIso,
    },
  ];

  const tasks: Task[] = [
    {
      id: 'demo-tsk-1',
      householdId: 'demo-hh-1',
      residentId: 'demo-res-1',
      category: 'avisar_sisreg',
      title: 'Avisar vaga SISREG: Ultrassom obstétrico na Policlínica',
      notes: 'Levar guia impressa e confirmar transporte.',
      dueDate: todayDateString(referenceDate),
      priority: 'alta',
      status: 'pendente',
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-tsk-2',
      householdId: 'demo-hh-2',
      residentId: 'demo-res-3',
      category: 'busca_ativa',
      title: 'Busca ativa TDO do Seu Jorge (passar antes das 10h)',
      dueDate: todayDateString(referenceDate),
      priority: 'alta',
      status: 'pendente',
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-tsk-3',
      householdId: 'demo-hh-3',
      residentId: 'demo-res-4',
      category: 'entregar_exame',
      title: 'Entregar resultado de hemograma da Dona Neuza',
      dueDate: daysAheadStr(2, referenceDate),
      priority: 'normal',
      status: 'pendente',
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-tsk-4',
      householdId: 'demo-hh-5',
      residentId: 'demo-res-2',
      category: 'bolsa_familia',
      title: 'Lembrar pesagem do Bolsa Família na Clínica da Família',
      dueDate: daysAheadStr(5, referenceDate),
      priority: 'normal',
      status: 'pendente',
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-tsk-5',
      householdId: 'demo-hh-1',
      residentId: 'demo-res-2',
      category: 'vacinacao',
      title: 'Conferir vacina de 15 meses do Enzo Gabriel',
      dueDate: daysAheadStr(1, referenceDate),
      priority: 'alta',
      status: 'pendente',
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const profile = await getOrCreateProfile(database);

  await database.transaction(
    'rw',
    [
      database.config,
      database.households,
      database.residents,
      database.visits,
      database.tasks,
    ],
    async () => {
      await database.households.bulkPut(households);
      await database.residents.bulkPut(residents);
      await database.visits.bulkPut(visits);
      await database.tasks.bulkPut(tasks);
      await database.config.put({
        ...profile,
        unitName: profile.unitName || 'CF Zilda Arns (Exemplo)',
        teamName: profile.teamName || 'Equipe Guanabara',
        microarea: profile.microarea || 'Microárea 04',
        onboardingCompleted: true,
        isDemoLoaded: true,
        updatedAt: nowIso,
      });
    },
  );
}

export async function clearDemoMicroarea(
  database: AcsDatabase = db,
): Promise<void> {
  const profile = await getOrCreateProfile(database);
  await database.transaction(
    'rw',
    [
      database.config,
      database.households,
      database.residents,
      database.visits,
      database.tasks,
    ],
    async () => {
      const demoHouseholds = await database.households
        .filter((h) => Boolean(h.isDemo))
        .primaryKeys();
      const demoResidents = await database.residents
        .filter((r) => Boolean(r.isDemo))
        .primaryKeys();
      const demoVisits = await database.visits
        .filter((v) => Boolean(v.isDemo))
        .primaryKeys();
      const demoTasks = await database.tasks
        .filter((t) => Boolean(t.isDemo))
        .primaryKeys();

      await database.households.bulkDelete(demoHouseholds);
      await database.residents.bulkDelete(demoResidents);
      await database.visits.bulkDelete(demoVisits);
      await database.tasks.bulkDelete(demoTasks);

      await database.config.put({
        ...profile,
        unitName:
          profile.unitName === 'CF Zilda Arns (Exemplo)' ? '' : profile.unitName,
        isDemoLoaded: false,
        updatedAt: new Date().toISOString(),
      });
    },
  );
}
