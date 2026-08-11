"use strict";

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

const FONTE_PADRAO = "'Segoe UI', wf_segoe-ui_normal, helvetica, arial, sans-serif";

/** Controle compacto de fonte (família, tamanho, N/I/S) + cor, padrão do Power BI. */
function grupoDeTexto(prefixo: string, tamanho: number, cor: string, negrito: boolean) {
    return {
        font: new formattingSettings.FontControl({
            name: prefixo + "Font",
            displayName: "Fonte",
            fontFamily: new formattingSettings.FontPicker({
                name: prefixo + "FontFamily",
                value: FONTE_PADRAO,
            }),
            fontSize: new formattingSettings.NumUpDown({
                name: prefixo + "FontSize",
                displayName: "Tamanho",
                value: tamanho,
            }),
            bold: new formattingSettings.ToggleSwitch({
                name: prefixo + "Bold",
                value: negrito,
            }),
            italic: new formattingSettings.ToggleSwitch({
                name: prefixo + "Italic",
                value: false,
            }),
            underline: new formattingSettings.ToggleSwitch({
                name: prefixo + "Underline",
                value: false,
            }),
        }),
        color: new formattingSettings.ColorPicker({
            name: prefixo + "Color",
            displayName: "Cor",
            value: { value: cor },
        }),
    };
}

class ColunasCard extends FormattingSettingsCard {
    corFundo = new formattingSettings.ColorPicker({
        name: "corFundo",
        displayName: "Fundo da coluna",
        value: { value: "#F4F4EE" },
    });
    larguraMin = new formattingSettings.NumUpDown({
        name: "larguraMin",
        displayName: "Largura mínima (px)",
        value: 180,
    });
    raio = new formattingSettings.NumUpDown({
        name: "raio",
        displayName: "Cantos (px)",
        value: 10,
    });
    espaco = new formattingSettings.NumUpDown({
        name: "espaco",
        displayName: "Espaço entre colunas (px)",
        value: 8,
    });

    name: string = "colunas";
    displayName: string = "Colunas";
    slices: Array<FormattingSettingsSlice> = [this.corFundo, this.larguraMin, this.raio, this.espaco];
}

class CoresColunasCard extends FormattingSettingsCard {
    ativar = new formattingSettings.ToggleSwitch({
        name: "ativar",
        displayName: "Usar cores personalizadas",
        value: false,
    });
    cores: formattingSettings.ColorPicker[] = [];

    name: string = "coresColunas";
    displayName: string = "Cores das colunas (pelo nº de ordem)";
    slices: Array<FormattingSettingsSlice> = [];

    constructor() {
        super();
        const padrao = ["#610620", "#A02140", "#C98A00", "#2E8B57", "#8A8A82", "#3B6FA0", "#7A4FA3", "#B5B5AC", "#2E8B57", "#7A1F1F"];
        for (let i = 0; i < 10; i++) {
            this.cores.push(new formattingSettings.ColorPicker({
                name: "cor" + (i + 1),
                displayName: "Cor da coluna " + (i + 1),
                value: { value: padrao[i] },
            }));
        }
        this.slices = [this.ativar, ...this.cores];
    }
}

class CabecalhoCard extends FormattingSettingsCard {
    t = grupoDeTexto("cab", 12, "#444444", true);
    uppercase = new formattingSettings.ToggleSwitch({
        name: "cabUppercase",
        displayName: "Maiúsculas",
        value: true,
    });
    mostrarContador = new formattingSettings.ToggleSwitch({
        name: "mostrarContador",
        displayName: "Mostrar contador",
        value: true,
    });
    corTextoContador = new formattingSettings.ColorPicker({
        name: "corTextoContador",
        displayName: "Cor do texto do contador",
        value: { value: "#FFFFFF" },
    });

    name: string = "cabecalho";
    displayName: string = "Cabeçalho das colunas";
    slices: Array<FormattingSettingsSlice> = [
        this.t.font, this.t.color, this.uppercase, this.mostrarContador, this.corTextoContador,
    ];
}

class CartoesCard extends FormattingSettingsCard {
    corFundo = new formattingSettings.ColorPicker({
        name: "corFundo",
        displayName: "Fundo do cartão",
        value: { value: "#FFFFFF" },
    });
    raio = new formattingSettings.NumUpDown({
        name: "raio",
        displayName: "Cantos (px)",
        value: 8,
    });
    sombra = new formattingSettings.ToggleSwitch({
        name: "sombra",
        displayName: "Sombra",
        value: true,
    });
    faixaCor = new formattingSettings.ToggleSwitch({
        name: "faixaCor",
        displayName: "Faixa colorida na lateral",
        value: true,
    });
    espessuraFaixa = new formattingSettings.NumUpDown({
        name: "espessuraFaixa",
        displayName: "Espessura da faixa (px)",
        value: 3,
    });
    espaco = new formattingSettings.NumUpDown({
        name: "espaco",
        displayName: "Espaço entre cartões (px)",
        value: 6,
    });

    name: string = "cartoes";
    displayName: string = "Cartões";
    slices: Array<FormattingSettingsSlice> = [
        this.corFundo, this.raio, this.sombra, this.faixaCor, this.espessuraFaixa, this.espaco,
    ];
}

class RotuloCard extends FormattingSettingsCard {
    t = grupoDeTexto("rot", 11, "#555555", true);
    name: string = "rotulo";
    displayName: string = "Rótulo do cartão";
    slices: Array<FormattingSettingsSlice> = [this.t.font, this.t.color];
}

class TituloCard extends FormattingSettingsCard {
    t = grupoDeTexto("tit", 13, "#333333", false);
    quebrarLinha = new formattingSettings.ToggleSwitch({
        name: "titQuebrar",
        displayName: "Quebrar em várias linhas",
        value: false,
    });
    name: string = "titulo";
    displayName: string = "Título do cartão";
    slices: Array<FormattingSettingsSlice> = [this.t.font, this.t.color, this.quebrarLinha];
}

class SubtituloCard extends FormattingSettingsCard {
    t = grupoDeTexto("sub", 11, "#999999", false);
    name: string = "subtitulo";
    displayName: string = "Subtítulo do cartão";
    slices: Array<FormattingSettingsSlice> = [this.t.font, this.t.color];
}

export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    colunasCard = new ColunasCard();
    coresColunasCard = new CoresColunasCard();
    cabecalhoCard = new CabecalhoCard();
    cartoesCard = new CartoesCard();
    rotuloCard = new RotuloCard();
    tituloCard = new TituloCard();
    subtituloCard = new SubtituloCard();
    cards = [
        this.colunasCard, this.coresColunasCard, this.cabecalhoCard, this.cartoesCard,
        this.rotuloCard, this.tituloCard, this.subtituloCard,
    ];
}
