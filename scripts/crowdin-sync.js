import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const staticDir = fileURLToPath(new URL("../src/lib/static/", import.meta.url));
const api = "https://api.crowdin.com/api/v2";

const crowdinLanguages = {
    de: "de",
    es: "es-ES",
    fr: "fr",
    it: "it",
    ja: "ja",
    pt: "pt-BR",
    ru: "ru",
    zh: "zh-CN",
    zx: "zh-TW",
    tr: "tr",
    hu: "hu",
};

const ident = (model, id, field) => `app-models-${model}-${id}-${field}`.toLowerCase();

function* translatableStrings({ weapons, armours, perks, lanternCores }) {
    for (const w of Object.values(weapons)) {
        yield [ident("weapon", w.id, "name"), w.name];
        for (const ability of ["special", "active", "passive"]) {
            yield [ident("weapon", w.id, `${ability}Name`), w[ability]?.name];
            yield [ident("weapon", w.id, `${ability}Description`), w[ability]?.description];
        }
        for (const [row, talent] of w.talents.entries()) {
            yield [ident("weapon", w.id, `talent-${row}-name`), talent.name];
            for (const [col, option] of talent.options.entries()) {
                yield [ident("weapon", w.id, `talent-${row}-${col}-description`), option?.description];
            }
        }
    }
    for (const a of Object.values(armours)) {
        yield [ident("armour", a.id, "name"), a.name];
    }
    for (const p of Object.values(perks)) {
        yield [ident("perk", p.id, "name"), p.name];
        yield [ident("perk", p.id, "effect"), p.effect];
    }
    for (const l of Object.values(lanternCores)) {
        yield [ident("lanterncore", l.id, "name"), l.name];
        for (const ability of ["active", "passive"]) {
            yield [ident("lanterncore", l.id, `${ability}Title`), l[ability]?.title];
            yield [ident("lanterncore", l.id, ability), l[ability]?.description];
        }
    }
}

export const applyTranslations = (data, translations, stats) => {
    for (const [lang, strings] of Object.entries(translations)) {
        for (const [key, str] of translatableStrings(data)) {
            if (str && key in strings) {
                str[lang] = strings[key];
            }
        }
        // UI strings use their i18n.json key as Crowdin ident
        for (const key of Object.keys(data.i18n.en)) {
            if (key in strings) {
                data.i18n[lang][key] = strings[key];
            }
        }
    }
    data.i18n.__stats = stats;
};

const legacySystems = ["reforged", "unforged"];

const legacyTypes = ["weapons", "armours", "perks", "cells", "parts", "lanterns", "omnicells"];

const readLegacyData = (system) =>
    Object.fromEntries(
        legacyTypes.map((type) => [type, JSON.parse(readFileSync(`${staticDir}${system}/${type}.json`, "utf8"))]),
    );

const isTranslatable = (v) =>
    v !== null &&
    typeof v === "object" &&
    typeof v.en === "string" &&
    Object.values(v).every((s) => typeof s === "string");

export function* legacyStrings(value, path) {
    if (isTranslatable(value)) {
        yield [path, value];
    } else if (value !== null && typeof value === "object") {
        for (const [key, child] of Object.entries(value)) {
            yield* legacyStrings(child, `${path}.${key}`);
        }
    }
}

const legacyIdent = (path) => {
    const [system, type, ...rest] = path.split(".");
    return [system, type.replace(/s$/, ""), ...rest].join("-").toLowerCase();
};

export const legacyIdents = (data, system) => {
    const identOf = new Map();
    return [...legacyStrings(data, system)].map(([path, str]) => {
        if (!identOf.has(str.en)) {
            identOf.set(str.en, legacyIdent(path));
        }

        return [identOf.get(str.en), str];
    });
};

export const legacySource = (data, system) =>
    Object.fromEntries(legacyIdents(data, system).map(([ident, str]) => [ident, str.en]));

export const legacyTranslations = (data, system) => {
    const idents = legacyIdents(data, system);
    return Object.fromEntries(
        Object.entries(crowdinLanguages).map(([lang, crowdinLang]) => {
            const strings = {};
            for (const [ident, str] of idents) {
                if (lang in str && !(ident in strings)) {
                    strings[ident] = str[lang];
                }
            }

            return [crowdinLang, strings];
        }),
    );
};

export const applyLegacyTranslations = (data, system, translations) => {
    const idents = legacyIdents(data, system);
    for (const [lang, strings] of Object.entries(translations)) {
        for (const [ident, str] of idents) {
            if (ident in strings && strings[ident] !== str.en) {
                str[lang] = strings[ident];
            }
        }
    }
};

const crowdin = async (path, init = {}) => {
    const res = await fetch(`${api}${path}`, {
        ...init,
        headers: { Authorization: `Bearer ${process.env.CROWDIN_TOKEN}`, "Content-Type": "application/json" },
    });
    if (!res.ok) {
        throw new Error(`Crowdin ${path}: ${res.status} ${await res.text()}`);
    }
    return (await res.json()).data;
};

const downloadTranslations = async (project, fileId) => {
    const translations = {};
    for (const [lang, crowdinLang] of Object.entries(crowdinLanguages)) {
        const { url } = await crowdin(`/projects/${project}/translations/builds/files/${fileId}`, {
            method: "POST",
            // skip untranslated so Crowdin's stale English never overwrites ours
            body: JSON.stringify({ targetLanguageId: crowdinLang, skipUntranslatedStrings: true }),
        });

        const res = await fetch(url);
        if (!res.ok) {
            throw new Error(`Downloading ${crowdinLang}: ${res.status}`);
        }

        translations[lang] = await res.json();
    }

    return translations;
};

const main = async () => {
    const project = process.env.CROWDIN_PROJECT;
    if (!process.env.CROWDIN_TOKEN || !project) {
        throw new Error("CROWDIN_TOKEN and CROWDIN_PROJECT must be set");
    }

    const crowdinFiles = await crowdin(`/projects/${project}/files?limit=500`);
    const fileIdOf = (name) => crowdinFiles.find((f) => f.data.name === `${name}.json`)?.data.id;
    const fileId = fileIdOf("awakened");
    if (!fileId) {
        throw new Error("awakened.json not found in Crowdin project");
    }

    const translations = await downloadTranslations(project, fileId);
    const progress = await crowdin(`/projects/${project}/languages/progress?limit=500`);
    const stats = {};
    for (const [lang, crowdinLang] of Object.entries(crowdinLanguages)) {
        const words = progress.find((p) => p.data.languageId === crowdinLang)?.data.words;
        if (words?.total) {
            const { total, translated, approved } = words;
            stats[lang] = { total, translated, approved, progress: Math.round((translated / total) * 100) };
        }
    }

    const staticFiles = {
        weapons: "awakened/weapons.json",
        armours: "awakened/armours.json",
        perks: "awakened/perks.json",
        lanternCores: "awakened/lantern-cores.json",
        i18n: "i18n.json",
    };

    const data = Object.fromEntries(
        Object.entries(staticFiles).map(([k, f]) => [k, JSON.parse(readFileSync(staticDir + f, "utf8"))]),
    );

    applyTranslations(data, translations, stats);

    for (const [k, f] of Object.entries(staticFiles)) {
        writeFileSync(staticDir + f, `${JSON.stringify(data[k], null, 4)}\n`);
    }

    console.log(`Imported ${Object.keys(translations).length} languages`);

    for (const system of legacySystems) {
        const legacyFileId = fileIdOf(system);
        if (!legacyFileId) {
            console.log(`${system}.json not found in Crowdin project, skipping`);
            continue;
        }

        const data = readLegacyData(system);

        applyLegacyTranslations(data, system, await downloadTranslations(project, legacyFileId));

        for (const [type, items] of Object.entries(data)) {
            writeFileSync(`${staticDir}${system}/${type}.json`, `${JSON.stringify(items, null, 4)}\n`);
        }

        console.log(`Imported ${system} translations`);
    }
};

const exportLegacySources = (dir) => {
    const write = (path, json) => {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, `${JSON.stringify(json, null, 4)}\n`);
    };

    for (const system of legacySystems) {
        const data = readLegacyData(system);
        write(`${dir}/${system}.json`, legacySource(data, system));
        for (const [crowdinLang, strings] of Object.entries(legacyTranslations(data, system))) {
            if (Object.keys(strings).length > 0) {
                write(`${dir}/${crowdinLang}/${system}.json`, strings);
            }
        }

        console.log(`Wrote ${dir}/${system}.json and its translations`);
    }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    if (process.argv[2] === "export") {
        exportLegacySources(process.argv[3] ?? ".");
    } else {
        await main();
    }
}
