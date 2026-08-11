# Modern Kanban

**[Português]** Quadro kanban para Power BI: colunas por categoria, rolagem interna sem limite de itens e seleção cruzada de verdade (clique no cartão filtra os demais visuais).

**[English]** A kanban board custom visual for Power BI: category columns, per-column scrolling with no item cap, and real cross-filtering (clicking a card filters the other visuals). Documentation below is in Brazilian Portuguese; the visual UI is language-neutral.

---

## Por que ele existe

Os caminhos usuais para desenhar um quadro de fluxo no Power BI têm tetos duros:

- **Medidas DAX que geram HTML** (visual HTML Content) esbarram no limite de ~32 mil caracteres por medida. Com listas reais, a saída é cortar itens ("+69 tarefas...") ou estourar o visual.
- **Tabela e matriz nativas** mostram tudo, mas não desenham cartões nem comunicam fluxo.

O Modern Kanban resolve os dois lados: é um visual nativo, então **não tem limite de string** (renderiza até 30 mil linhas, com rolagem própria em cada coluna) e participa do **modelo de interação do Power BI**: seleção cruzada, realce e filtros dos segmentadores.

## Instalação

1. Baixe o `.pbiviz` mais recente na aba **Releases**.
2. No Power BI Desktop: painel **Visualizações**, botão **...**, **Importar um visual de um arquivo**.
3. O ícone do quadro aparece na paleta de visuais.

## Campos (data roles)

| Campo | Obrigatório | O que faz |
|---|---|---|
| **Coluna (fluxo)** | sim | Define as colunas do quadro (ex.: situação, etapa, status) |
| **Título do cartão** | sim | Texto principal do cartão |
| **Subtítulo** | não | Segunda linha (ex.: cliente, loja) |
| **Rótulo (canto do cartão)** | não | Texto pequeno e forte no topo (ex.: data/hora, código) |
| **Detalhe (hover)** | não | Até **3 campos**; entram na dica de ferramenta nativa do cartão (ex.: responsável + descrição) |
| **Ordem das colunas** | não | Número que ordena as colunas (sem ele: ordem alfabética) |
| **Ordem dos cartões** | não | Ordena os cartões dentro da coluna; aceita data, número ou texto (sem ele: ordem de chegada) |

Datas no rótulo são exibidas como `dd/mm hh:mm`; na ordenação, datas e números são comparados pelo valor real, não pelo texto.

## Interação

- **Clique no cartão**: seleção cruzada (filtra/realça os demais visuais da página).
- **Ctrl+clique**: acumula seleção.
- **Clique no cabeçalho da coluna**: seleciona todos os cartões da coluna.
- **Clique no fundo do quadro**: limpa a seleção.
- Cartões não selecionados ficam esmaecidos enquanto houver seleção ativa.

## Formatação

Todos os grupos ficam no painel padrão de formatação do Power BI:

| Grupo | Opções |
|---|---|
| **Colunas** | cor de fundo, largura mínima, cantos, espaço entre colunas |
| **Cabeçalho das colunas** | fonte, tamanho, negrito/itálico/sublinhado, cor, maiúsculas, contador (exibir e cor do texto) |
| **Cartões** | cor de fundo, cantos, sombra, faixa colorida lateral (exibir e espessura), espaço entre cartões |
| **Rótulo do cartão** | fonte, tamanho, negrito/itálico/sublinhado, cor |
| **Título do cartão** | fonte, tamanho, negrito/itálico/sublinhado, cor, quebra em várias linhas |
| **Subtítulo do cartão** | fonte, tamanho, negrito/itálico/sublinhado, cor |

A **cor de cada coluna** (borda do cabeçalho, contador e faixa dos cartões) tem dois modos: por padrão vem da paleta do tema do relatório, associada ao nome da coluna; ou ligue **"Cores das colunas (pelo nº de ordem)"** e escolha manualmente até 8 cores. Com o campo "Ordem das colunas" preenchido, a **cor N pertence à coluna de ordem N** e não muda quando um filtro esconde colunas (a cor da "Concluída" continua a mesma com ou sem a "Atrasada" na tela). Sem campo de ordem, as cores seguem a posição de exibição.

## Exemplo de uso (CRM)

Cenário que motivou o visual: acompanhamento de tarefas de CRM.

- Coluna (fluxo): `Situação` (Atrasada, Hoje, Amanhã, Até 7 dias, Depois)
- Título: `assunto`  ·  Subtítulo: `loja`  ·  Rótulo: `data`
- Detalhe: `responsáveis`  ·  Ordem das colunas: `Ordem Situação`  ·  Ordem dos cartões: `data`

Com segmentadores de funil/responsável na página, o quadro filtra e é filtrado.

## Limites conhecidos

- Até 30.000 linhas por atualização (limite do dataReduction configurado).
- A cor por coluna segue a paleta do tema; ainda não há seletor de cor por coluna no painel.
- Sem arrastar-e-soltar entre colunas: o Power BI é leitura, o quadro reflete o dado.

## Desenvolvimento

Feito com [pbiviz](https://learn.microsoft.com/power-bi/developer/visuals/) 7.x + TypeScript, sem dependências de runtime além das utils oficiais.

```bash
npm install
pbiviz package    # gera o .pbiviz em dist/
```

## Licença

[GPL-3.0](LICENSE). Gratuito e aberto; contribuições e issues são bem-vindas.
