"use strict";

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

const FONTE_PADRAO = "'Segoe UI', wf_segoe-ui_normal, helvetica, arial, sans-serif";

/** Fábrica dos slices de texto (fonte, tamanho, estilo, cor) usados em vários cards. */
function slicesDeTexto(prefixo: string, tamanho: number, cor: string, negrito: boolean) {
    return {
        fontFamily: new formattingSettings.FontPicker({
            name: prefixo + "FontFamily",
            displayName: "Fonte",
            value: FONTE_PADRAO,
        }),
        fontSize: new formattingSettings.NumUpDown({
            name: prefixo + "FontSize",
            displayName: "Tamanho",
            value: tamanho,
        }),
        bold: new formattingSettings.ToggleSwitch({
            name: prefixo + "Bold",
            displayName: "Negrito",
            value: negrito,
        }),
        italic: new formattingSettings.ToggleSwitch({
            name: prefixo + "Italic",
            displayName: "Itálico",
            value: false,
        }),
        underline: new formattingSettings.ToggleSwitch({
            name: prefixo + "Underline",
            displayName: "Sublinhado",
            value: false,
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

class CabecalhoCard extends FormattingSettingsCard {
    t = slicesDeTexto("cab", 12, "#444444", true);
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
        this.t.fontFamily, this.t.fontSize, this.t.bold, this.t.italic, this.t.underline,
        this.t.color, this.uppercase, this.mostrarContador, this.corTextoContador,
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
    t = slicesDeTexto("rot", 11, "#555555", true);
    name: string = "rotulo";
    displayName: string = "Rótulo do cartão";
    slices: Array<FormattingSettingsSlice> = [
        this.t.fontFamily, this.t.fontSize, this.t.bold, this.t.italic, this.t.underline, this.t.color,
    ];
}

class TituloCard extends FormattingSettingsCard {
    t = slicesDeTexto("tit", 13, "#333333", false);
    quebrarLinha = new formattingSettings.ToggleSwitch({
        name: "titQuebrar",
        displayName: "Quebrar em várias linhas",
        value: false,
    });
    name: string = "titulo";
    displayName: string = "Título do cartão";
    slices: Array<FormattingSettingsSlice> = [
        this.t.fontFamily, this.t.fontSize, this.t.bold, this.t.italic, this.t.underline,
        this.t.color, this.quebrarLinha,
    ];
}

class SubtituloCard extends FormattingSettingsCard {
    t = slicesDeTexto("sub", 11, "#999999", false);
    name: string = "subtitulo";
    displayName: string = "Subtítulo do cartão";
    slices: Array<FormattingSettingsSlice> = [
        this.t.fontFamily, this.t.fontSize, this.t.bold, this.t.italic, this.t.underline, this.t.color,
    ];
}

export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    colunasCard = new ColunasCard();
    cabecalhoCard = new CabecalhoCard();
    cartoesCard = new CartoesCard();
    rotuloCard = new RotuloCard();
    tituloCard = new TituloCard();
    subtituloCard = new SubtituloCard();
    cards = [
        this.colunasCard, this.cabecalhoCard, this.cartoesCard,
        this.rotuloCard, this.tituloCard, this.subtituloCard,
    ];
}
