# Caderno ACS Rio — PWA Offline-First

Aplicativo portátil (**PWA instalável e 100% offline**) desenvolvido para auxiliar Agentes Comunitárias de Saúde (ACS) da Estratégia Saúde da Família (ESF / SMS-Rio) no município do Rio de Janeiro.

## Principais Funcionalidades

- **Painel "Hoje"**: fila inteligente priorizada por risco e dias de atraso, contadores rápidos do mês e avisos urgentes de busca ativa.
- **Gestão da Microárea**: domicílios agrupados por **logradouro/setor** (rua, beco, viela, escadaria, bloco) com ponto de referência, busca instantânea (nome, apelido, CNS ou prontuário VitaCare) e atalho direto para WhatsApp ou ligação.
- **Linhas de Cuidado Prioritárias (SMS-Rio)**:
  - **Prioridade quinzenal (15 dias)**: Gestante, Puérpera, Criança < 2 anos, Tuberculose (TDO), Hanseníase e Acamado/Domiciliado.
  - **Acompanhamento regular (30 dias)**: Hipertensão (HAS), Diabetes (DM), Idoso frágil e Saúde Mental.
  - Possibilidade de sobrescrever o intervalo manualmente em qualquer domicílio.
- **Registro Rápido de Visitas**: *bottom sheet* de 2 toques (`Realizada`, `Casa fechada / Ausente`, `Recusada`, `Mudou-se`). Visitas ausentes ou recusadas ficam registradas no histórico e mantêm o alerta de retorno ativo.
- **Pendências e Busca Ativa**: lembretes categorizados (`SISREG`, `Exame`, `Vacina`, `Bolsa Família`, `Busca Ativa`, `Outro`).
- **Privacidade LGPD**:
  - 100% dos dados ficam salvos localmente no `IndexedDB` do celular (nenhum servidor externo recebe dados de pacientes).
  - Exportação e restauração de backup em arquivo `.acsbak.json` criptografado com senha (`AES-GCM 256-bit` + `PBKDF2-SHA256`).
  - Bloqueio opcional por PIN numérico (4 a 6 dígitos).

## Como Executar Localmente

```powershell
npm install
npm run dev
```

## Testes e Build de Produção

```powershell
npm test -- --run
npm run build
npm run preview
```

## Acesso Online (GitHub Pages)

O aplicativo está publicado automaticamente via GitHub Actions no GitHub Pages:

- **Link direto (HTTPS / PWA):** https://felippebueno25.github.io/caderno-acs-rio/

Qualquer `git push` na branch `main` roda os testes automatizados (`Vitest`) e atualiza o site automaticamente pelo workflow `.github/workflows/deploy-pages.yml`.

## Como Instalar no Celular Dela

1. Abra https://felippebueno25.github.io/caderno-acs-rio/ no celular dela:
   - **Android (Chrome):** menu `⋮` → **Instalar aplicativo**.
   - **iPhone (Safari):** botão **Compartilhar** → **Adicionar à Tela de Início**.
2. Pronto! O ícone **ACS Rio** ficará na tela inicial e funcionará 100% offline mesmo sem sinal de internet nas ruas ou becos da microárea.
