/*
 * Modern Kanban — quadro de fluxo para Power BI.
 *
 * Agrupa linhas em colunas (ex.: situação da tarefa), com rolagem interna por
 * coluna (sem limite de itens) e seleção cruzada: clique no cartão filtra os
 * demais visuais; Ctrl+clique acumula; clique no cabeçalho seleciona a coluna.
 */
"use strict";

import powerbi from "powerbi-visuals-api";
import "./../style/visual.less";

import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import ISelectionManager = powerbi.extensibility.ISelectionManager;
import ISelectionId = powerbi.visuals.ISelectionId;
import DataViewTable = powerbi.DataViewTable;
import ITooltipService = powerbi.extensibility.ITooltipService;
import VisualTooltipDataItem = powerbi.extensibility.VisualTooltipDataItem;

import { FormattingSettingsService, formattingSettings } from "powerbi-visuals-utils-formattingmodel";
import { VisualFormattingSettingsModel } from "./settings";

interface EstiloTexto {
    font: formattingSettings.FontControl;
    color: formattingSettings.ColorPicker;
}

interface Cartao {
    titulo: string;
    subtitulo: string;
    rotulo: string;
    tooltipItems: VisualTooltipDataItem[];
    ordem: string;
    selectionId: ISelectionId;
    el?: HTMLElement;
}

interface Coluna {
    nome: string;
    ordem: number;
    cartoes: Cartao[];
    cor: string;
}

export class Visual implements IVisual {
    private host: IVisualHost;
    private raiz: HTMLElement;
    private selectionManager: ISelectionManager;
    private tooltipService: ITooltipService;
    private formattingSettings: VisualFormattingSettingsModel;
    private formattingSettingsService: FormattingSettingsService;
    private cartoes: Cartao[] = [];

    constructor(options: VisualConstructorOptions) {
        this.host = options.host;
        this.formattingSettingsService = new FormattingSettingsService();
        this.selectionManager = this.host.createSelectionManager();
        this.tooltipService = this.host.tooltipService;
        this.raiz = document.createElement("div");
        this.raiz.className = "mk-quadro";
        options.element.appendChild(this.raiz);

        this.raiz.addEventListener("click", (e) => {
            if (e.target === this.raiz) {
                this.selectionManager.clear();
                this.pintarSelecao([]);
            }
        });

        this.selectionManager.registerOnSelectCallback((ids: ISelectionId[]) => {
            this.pintarSelecao(ids);
        });
    }

    public update(options: VisualUpdateOptions) {
        this.formattingSettings = this.formattingSettingsService
            .populateFormattingSettingsModel(VisualFormattingSettingsModel, options.dataViews?.[0]);

        this.raiz.replaceChildren();
        this.cartoes = [];

        const tabela: DataViewTable = options.dataViews?.[0]?.table;
        if (!tabela || !tabela.rows || tabela.rows.length === 0) {
            this.mostrarAviso("Arraste campos para Coluna (fluxo) e Título do cartão.");
            return;
        }

        const idx = this.mapearPapeis(tabela);
        if (idx.coluna < 0 || idx.titulo < 0) {
            this.mostrarAviso("Preencha ao menos Coluna (fluxo) e Título do cartão.");
            return;
        }

        this.raiz.style.gap = this.formattingSettings.colunasCard.espaco.value + "px";

        const mapa = new Map<string, Coluna>();
        tabela.rows.forEach((linha, i) => {
            const nomeCol = this.texto(linha[idx.coluna]) || "(sem coluna)";
            if (!mapa.has(nomeCol)) {
                mapa.set(nomeCol, {
                    nome: nomeCol,
                    ordem: Number.MAX_SAFE_INTEGER,
                    cartoes: [],
                    cor: this.host.colorPalette.getColor(nomeCol).value,
                });
            }
            const col = mapa.get(nomeCol);
            const ordemCol = idx.ordemColuna >= 0 ? Number(linha[idx.ordemColuna]) : NaN;
            if (!isNaN(ordemCol)) { col.ordem = Math.min(col.ordem, ordemCol); }
            // dica de ferramenta nativa: nome do campo + valor, por cartão
            const itens: VisualTooltipDataItem[] = [];
            const poeItem = (indice: number) => {
                if (indice < 0) { return; }
                const valor = this.texto(linha[indice]);
                if (valor === "") { return; }
                itens.push({ displayName: tabela.columns[indice].displayName, value: valor });
            };
            poeItem(idx.titulo);
            poeItem(idx.subtitulo);
            poeItem(idx.rotulo);
            idx.detalhes.forEach(poeItem);

            const cartao: Cartao = {
                titulo: this.texto(linha[idx.titulo]),
                subtitulo: idx.subtitulo >= 0 ? this.texto(linha[idx.subtitulo]) : "",
                rotulo: idx.rotulo >= 0 ? this.texto(linha[idx.rotulo]) : "",
                tooltipItems: itens,
                ordem: idx.ordemCartao >= 0 ? this.chaveOrdem(linha[idx.ordemCartao]) : String(i).padStart(9, "0"),
                selectionId: this.host.createSelectionIdBuilder().withTable(tabela, i).createSelectionId(),
            };
            col.cartoes.push(cartao);
            this.cartoes.push(cartao);
        });

        const colunas = Array.from(mapa.values());
        colunas.sort((a, b) => (a.ordem - b.ordem) || a.nome.localeCompare(b.nome));
        colunas.forEach((c) => c.cartoes.sort((a, b) => a.ordem.localeCompare(b.ordem)));

        // Cores personalizadas: presas ao NÚMERO da "Ordem das colunas" quando
        // ele existe (cor N = coluna de ordem N, filtrada ou não; a cor não
        // desliza quando uma coluna some). Sem ordem definida, cai na posição.
        const cfgCores = this.formattingSettings.coresColunasCard;
        if (cfgCores.ativar.value) {
            colunas.forEach((c, i) => {
                const temOrdem = Number.isFinite(c.ordem) && c.ordem >= 1 && c.ordem <= cfgCores.cores.length;
                const slot = temOrdem ? Math.floor(c.ordem) - 1 : i;
                if (slot >= 0 && slot < cfgCores.cores.length) { c.cor = cfgCores.cores[slot].value.value; }
            });
        }

        for (const col of colunas) {
            this.raiz.appendChild(this.montarColuna(col));
        }

        this.pintarSelecao(this.selectionManager.getSelectionIds() as ISelectionId[]);
    }

    private aplicarTexto(el: HTMLElement, t: EstiloTexto) {
        el.style.fontFamily = t.font.fontFamily?.value ?? "";
        el.style.fontSize = (t.font.fontSize?.value ?? 12) + "px";
        el.style.fontWeight = t.font.bold?.value ? "700" : "400";
        el.style.fontStyle = t.font.italic?.value ? "italic" : "normal";
        el.style.textDecoration = t.font.underline?.value ? "underline" : "none";
        el.style.color = t.color.value.value;
    }

    private montarColuna(col: Coluna): HTMLElement {
        const cfg = this.formattingSettings;
        const elCol = document.createElement("div");
        elCol.className = "mk-coluna";
        elCol.style.background = cfg.colunasCard.corFundo.value.value;
        elCol.style.minWidth = cfg.colunasCard.larguraMin.value + "px";
        elCol.style.borderRadius = cfg.colunasCard.raio.value + "px";

        const cab = document.createElement("div");
        cab.className = "mk-cab";
        cab.style.borderColor = col.cor;
        const nome = document.createElement("span");
        nome.className = "mk-cab-nome";
        nome.textContent = col.nome;
        this.aplicarTexto(nome, cfg.cabecalhoCard.t);
        nome.style.textTransform = cfg.cabecalhoCard.uppercase.value ? "uppercase" : "none";
        cab.appendChild(nome);
        if (cfg.cabecalhoCard.mostrarContador.value) {
            const qtd = document.createElement("span");
            qtd.className = "mk-cab-qtd";
            qtd.style.background = col.cor;
            qtd.style.color = cfg.cabecalhoCard.corTextoContador.value.value;
            qtd.style.fontSize = Math.max(9, (cfg.cabecalhoCard.t.font.fontSize?.value ?? 12) - 1) + "px";
            qtd.textContent = String(col.cartoes.length);
            cab.appendChild(qtd);
        }
        cab.addEventListener("click", (e) => {
            e.stopPropagation();
            const ids = col.cartoes.map((c) => c.selectionId);
            this.selectionManager.select(ids, (e as MouseEvent).ctrlKey).then((sel) => {
                this.pintarSelecao(sel as ISelectionId[]);
            });
        });
        elCol.appendChild(cab);

        const corpo = document.createElement("div");
        corpo.className = "mk-corpo";
        for (const cartao of col.cartoes) {
            corpo.appendChild(this.montarCartao(cartao, col));
        }
        elCol.appendChild(corpo);
        return elCol;
    }

    private montarCartao(cartao: Cartao, col: Coluna): HTMLElement {
        const cfg = this.formattingSettings;
        const el = document.createElement("div");
        el.className = "mk-cartao";
        el.style.background = cfg.cartoesCard.corFundo.value.value;
        el.style.borderRadius = cfg.cartoesCard.raio.value + "px";
        el.style.marginBottom = cfg.cartoesCard.espaco.value + "px";
        if (!cfg.cartoesCard.sombra.value) { el.style.boxShadow = "none"; }
        if (cfg.cartoesCard.faixaCor.value) {
            el.style.borderLeft = cfg.cartoesCard.espessuraFaixa.value + "px solid " + col.cor;
        }
        cartao.el = el;

        if (cartao.rotulo) {
            const r = document.createElement("div");
            r.className = "mk-rotulo";
            r.textContent = cartao.rotulo;
            this.aplicarTexto(r, cfg.rotuloCard.t);
            el.appendChild(r);
        }
        const t = document.createElement("div");
        t.className = "mk-titulo";
        t.textContent = cartao.titulo;
        this.aplicarTexto(t, cfg.tituloCard.t);
        if (cfg.tituloCard.quebrarLinha.value) { t.classList.add("mk-quebra"); }
        el.appendChild(t);
        if (cartao.subtitulo) {
            const s = document.createElement("div");
            s.className = "mk-subtitulo";
            s.textContent = cartao.subtitulo;
            this.aplicarTexto(s, cfg.subtituloCard.t);
            el.appendChild(s);
        }
        if (cartao.tooltipItems.length > 0) {
            el.addEventListener("mousemove", (e) => {
                this.tooltipService.show({
                    dataItems: cartao.tooltipItems,
                    identities: [cartao.selectionId],
                    coordinates: [e.clientX, e.clientY],
                    isTouchEvent: false,
                });
            });
            el.addEventListener("mouseleave", () => {
                this.tooltipService.hide({ immediately: false, isTouchEvent: false });
            });
        }

        el.addEventListener("click", (e) => {
            e.stopPropagation();
            this.selectionManager.select(cartao.selectionId, (e as MouseEvent).ctrlKey).then((sel) => {
                this.pintarSelecao(sel as ISelectionId[]);
            });
        });
        return el;
    }

    private pintarSelecao(selecionados: ISelectionId[]) {
        const temSelecao = selecionados && selecionados.length > 0;
        for (const cartao of this.cartoes) {
            if (!cartao.el) { continue; }
            const marcado = temSelecao && selecionados.some((s) => s.equals(cartao.selectionId));
            cartao.el.classList.toggle("mk-selecionado", marcado);
            cartao.el.classList.toggle("mk-apagado", temSelecao && !marcado);
        }
    }

    private mostrarAviso(mensagem: string) {
        const aviso = document.createElement("div");
        aviso.className = "mk-vazio";
        aviso.textContent = mensagem;
        this.raiz.appendChild(aviso);
    }

    private mapearPapeis(tabela: DataViewTable) {
        const acha = (papel: string) =>
            tabela.columns.findIndex((c) => c.roles && (c.roles as Record<string, boolean>)[papel]);
        const detalhes: number[] = [];
        tabela.columns.forEach((c, i) => {
            if (c.roles && (c.roles as Record<string, boolean>)["detalhe"]) { detalhes.push(i); }
        });
        return {
            coluna: acha("coluna"),
            titulo: acha("titulo"),
            subtitulo: acha("subtitulo"),
            rotulo: acha("rotulo"),
            detalhes,
            ordemColuna: acha("ordemColuna"),
            ordemCartao: acha("ordemCartao"),
        };
    }

    private chaveOrdem(v: powerbi.PrimitiveValue): string {
        // chave ORDENÁVEL como texto: data vira epoch com zeros à esquerda,
        // número idem; só texto livre fica como veio
        if (v === null || v === undefined) { return "~"; }   // vazio vai para o fim
        if (v instanceof Date) { return String(v.getTime()).padStart(15, "0"); }
        if (typeof v === "number") { return String(v).padStart(15, "0"); }
        return String(v);
    }

    private texto(v: powerbi.PrimitiveValue): string {
        if (v === null || v === undefined) { return ""; }
        if (v instanceof Date) {
            return v.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
                + " " + v.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
        }
        return String(v);
    }

    public getFormattingModel(): powerbi.visuals.FormattingModel {
        return this.formattingSettingsService.buildFormattingModel(this.formattingSettings);
    }
}
