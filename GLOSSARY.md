# Caderno ACS Rio

Aplicativo offline-first de campo para Agentes Comunitárias de Saúde (ACS) da Estratégia Saúde da Família (ESF / SMS-Rio) acompanharem sua **Microárea** no município do Rio de Janeiro.

## Language

**Microárea**:
Território de atuação sob responsabilidade de uma Agente Comunitária de Saúde, composto por **Logradouros** e **Domicílios**.
_Avoid_: Área, território, zona

**Logradouro**:
Rua, beco, viela, escadaria ou bloco que agrupa **Domicílios** no roteiro de visitas da **Microárea**.
_Avoid_: Setor, endereço-base

**Domicílio**:
Unidade residencial acompanhada na **Microárea**, identificada por seu **Logradouro**, número e nome da família, onde vivem os **Moradores**.
_Avoid_: Casa, família (como sinônimo genérico de unidade residencial)

**Morador**:
Pessoa residente em um **Domicílio**, com dados cadastrais (CNS, CPF, prontuário VitaCare) e **Linhas de cuidado** associadas.
_Avoid_: Paciente, usuário, cliente

**Linha de cuidado**:
Condição ou ciclo de vida acompanhado conforme protocolo da SMS-Rio, que define o intervalo padrão de visitas do **Domicílio** (15 dias para prioridade quinzenal ou 30 dias para acompanhamento regular).
_Avoid_: Tag, categoria clínica, grupo de risco

**Visita**:
Registro de comparecimento da ACS a um **Domicílio** em uma data, com desfecho (`Realizada`, `Casa fechada / Ausente`, `Recusada` ou `Mudou-se`) e motivo.
_Avoid_: Atendimento, check-in

**Pendência**:
Ação ou acompanhamento específico vinculado opcionalmente a um **Domicílio** ou **Morador** (como aviso de vaga SISREG, entrega de exame, vacinação, Bolsa Família ou busca ativa).
_Avoid_: Lembrete, aviso solto, tarefa
