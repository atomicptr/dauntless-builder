import { expect, test } from "vitest";
import { applyLegacyTranslations, legacySource, legacyTranslations } from "./crowdin-sync.js";

const fixture = () => ({
    weapons: {
        12: {
            id: 12,
            name: { en: "Sword", de: "Schwert alt" },
            effects: [
                { min_level: 1, effects: [{ title: null, description: { en: "Hit {damage}" }, values: [] }] },
                { min_level: 2, effects: [{ title: null, description: { en: "Hit {damage}" }, values: [] }] },
            ],
        },
    },
    lanterns: { 1: { id: 1, name: { en: "Lantern" }, builds: { en: "Nested" } } },
});

test("legacy strings get Awakened style idents, one per unique text", () => {
    expect(legacySource(fixture(), "reforged")).toStrictEqual({
        "reforged-weapon-12-name": "Sword",
        "reforged-weapon-12-effects-0-effects-0-description": "Hit {damage}",
        "reforged-lantern-1-name": "Lantern",
        "reforged-lantern-1-builds": "Nested",
    });

    const translations = legacyTranslations(fixture(), "reforged");
    expect(translations.de).toStrictEqual({ "reforged-weapon-12-name": "Schwert alt" });
    expect(translations.fr).toStrictEqual({});
});

test("one translated ident fills every occurrence of its text", () => {
    const data = fixture();
    applyLegacyTranslations(data, "reforged", {
        de: { "reforged-weapon-12-name": "Schwert" },
        fr: { "reforged-weapon-12-effects-0-effects-0-description": "Frappe {damage}" },
    });

    expect(data.weapons[12].name).toStrictEqual({ en: "Sword", de: "Schwert" });
    for (const level of data.weapons[12].effects) {
        expect(level.effects[0].description).toStrictEqual({ en: "Hit {damage}", fr: "Frappe {damage}" });
    }
});
