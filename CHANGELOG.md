# Changelog

## 1.4.0.0 (2026-08-11)

- Cores das colunas ampliadas de 8 para **10 slots**, para quadros com mais estados (ex.: funil de negociações com etapas + Ganha + Perdida).

## 1.3.1.0 (2026-08-11)

- Correção: as cores personalizadas passam a ser presas ao **número da "Ordem das colunas"** (cor N = coluna de ordem N), e não mais à posição de exibição. Antes, quando um filtro removia uma coluna (ex.: sem tarefas Atrasadas), as demais deslizavam e herdavam a cor errada; o verde da "Concluída" virava cinza. Sem campo de ordem, mantém o comportamento por posição.

## 1.3.0.0 (2026-08-11)

- **Dica de ferramenta nativa do Power BI** no lugar da caixa simples do navegador: mostra o nome de cada campo (título, subtítulo, rótulo e detalhes) com seu valor, no mesmo estilo dos demais visuais, e passa a suportar dicas de página de relatório (report page tooltips).

## 1.2.0.0 (2026-08-11)

- Controles de fonte no padrão compacto do Power BI (família, tamanho e botões N/I/S no mesmo grupo), no lugar dos switches individuais.
- **Cores por coluna**: grupo "Cores das colunas (na ordem)" com liga/desliga e 8 seletores; cada cor vale para a coluna naquela posição de exibição (cabeçalho, contador e faixa dos cartões). Desligado, continua a paleta do tema.
- **Detalhe (hover) aceita até 3 campos**, exibidos em linhas separadas na dica do cartão (ex.: responsável + descrição da tarefa).

## 1.1.0.0 (2026-08-11)

- Ícone próprio do visual (três colunas kanban na paleta do projeto).
- Personalização completa no painel de formatação: fonte, tamanho, negrito, itálico, sublinhado e cor para cabeçalho, rótulo, título e subtítulo; fundo/cantos/espaçamento de colunas e cartões; sombra e faixa lateral configuráveis; contador com cor de texto própria; opção de quebra de linha no título.
- Ordenação de cartões corrigida para datas e números (chave por valor real; antes datas ordenavam pelo texto formatado).

## 1.0.0.0 (2026-08-11)

- Primeira versão: colunas por categoria com rolagem interna sem limite de itens (até 30 mil linhas), seleção cruzada por cartão (Ctrl acumula) e por coluna, cores por coluna via paleta do tema, campos de rótulo/subtítulo/detalhe e ordenação de colunas e cartões.
