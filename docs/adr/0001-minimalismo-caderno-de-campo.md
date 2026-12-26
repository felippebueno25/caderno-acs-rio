# Minimalismo "Caderno de Campo" de alto contraste

Adotamos um sistema visual minimalista inspirado em um caderno de campo clínico — superfície clara (`#FFFFFF`), alinhamento único à esquerda, linhas contínuas separadas por divisórias de `1px` e tipografia `IBM Plex Sans` empacotada offline — mantendo alto contraste e alvos de toque ≥ 44px para uso com uma mão sob sol forte na rua. As 10 **Linhas de cuidado** e 6 categorias de **Pendência** usam tags neutras para que a cor comunique exclusivamente urgência clínica (vermelho/âmbar/verde) e ação principal (`#0B5C6B`), enquanto a barra inferior fica restrita às 3 abas de uso diário (`Hoje`, `Microárea`, `Pendências`) com `Ajustes` no cabeçalho.

## Considered Options

- **Cards encaixotados com badges multicoloridos (design anterior)**: criava ruído visual alto (16+ cores pastéis somadas à faixa lateral de 4px), diluindo o destaque real de visitas em atraso.
- **Minimalismo suave de baixo contraste**: tons muito claros e fontes finas prejudicam a leitura no celular sob luz solar direta durante o trabalho de campo.
- **Corte de funcionalidades ou alteração do schema local**: descartado porque o refactor é estritamente visual/UI e precisa preservar 100% de compatibilidade com dados no `IndexedDB` e backups `.acsbak.json` existentes.

## Consequences

- Todas as telas (`Hoje`, `Microárea`, `Pendências`, ficha do `Domicílio`, `Ajustes`, modais e bloqueio por PIN) seguem a mesma disciplina de cor, divisórias finas e vocabulário definido em `GLOSSARY.md`.
- A fonte `IBM Plex Sans` deve ser empacotada localmente (`@fontsource/ibm-plex-sans`) para garantir funcionamento 100% offline via cache de `.woff2` no Service Worker.
