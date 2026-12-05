import { get } from "svelte/store";
import { language } from "./state.svelte";
import type { I18nData, Language } from "./data/types";
import { renderSimpleVarsTemplate, type Vars } from "./utils/template-renderer";
import { derived } from "svelte/store";
import i18n from "./static/i18n.json";

export const i18nData = i18n as unknown as I18nData;

export const currentLanguage = (): Language => {
    return get(language);
};

export const format = (key: string, vars: Vars = {}): string => {
    const data = i18nData;
    const curr = get(language);

    if (curr in data && key in data[curr]) {
        return renderSimpleVarsTemplate(data[curr][key], vars);
    }

    if (key in data["en"]) {
        return renderSimpleVarsTemplate(data["en"][key], vars);
    }

    return `{{${key}}}`;
};

export const t = derived([language], () => format);
