// Pulls translations from Crowdin into src/lib/static/*.json, like phalanx's app:crowdin-sync did.
// Usage: CROWDIN_TOKEN=... CROWDIN_PROJECT=... node scripts/crowdin-sync.js
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const staticDir = fileURLToPath(new URL("../src/lib/static/", import.meta.url));
const api = "https://api.crowdin.com/api/v2";

// our language key -> crowdin language id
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

// Same as phalanx's TranslationService::makeIdent (Str::slug of "App\Models\<Model>-<id>-<field>").
const ident = (model, id, field) => `app-models-${model}-${id}-${field}`.toLowerCase();

// Yields [ident, translatable string object] for every string phalanx sent to Crowdin.
function* translatableStrings({ weapons, armours, perks, lanternCores, builds }) {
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
    for (const b of builds) {
        yield [ident("build", b.id, "name"), b.name];
        yield [ident("build", b.id, "description"), b.description];
    }
}

// Mutates data: translations is { [lang]: { [ident]: string } }, stats is i18n.json's __stats.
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

const main = async () => {
    const project = process.env.CROWDIN_PROJECT;
    if (!process.env.CROWDIN_TOKEN || !project) {
        throw new Error("CROWDIN_TOKEN and CROWDIN_PROJECT must be set");
    }

    const crowdinFiles = await crowdin(`/projects/${project}/files?limit=500`);
    const fileId = crowdinFiles.find((f) => f.data.name === "data.json")?.data.id;
    if (!fileId) {
        throw new Error("data.json not found in Crowdin project");
    }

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
        weapons: "weapons.json",
        armours: "armours.json",
        perks: "perks.json",
        lanternCores: "lantern-cores.json",
        builds: "builds.json",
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
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    await main();
}
