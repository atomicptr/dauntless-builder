import { expect, test } from "vitest";
import { applyTranslations } from "./crowdin-sync.js";

test("applies Crowdin translations by phalanx ident and keeps untouched strings", () => {
    const str = (en) => ({ de: en, en });
    const data = {
        weapons: {
            1: {
                id: 1,
                name: str("Sword"),
                special: { name: str("Special"), description: str("Desc") },
                active: null,
                passive: null,
                talents: [
                    { name: str("Row"), options: [{ type: "stat" }, { type: "custom", description: str("Opt") }] },
                ],
            },
        },
        armours: { 2: { id: 2, name: str("Helm") } },
        perks: { 3: { id: 3, name: str("Acidic"), effect: str("Effect") } },
        lanternCores: {
            4: { id: 4, name: str("Core"), active: { title: str("T"), description: str("D") }, passive: null },
        },
        builds: [{ id: 5, name: str("Build"), description: null }],
        i18n: { __stats: {}, en: { hello: "Hello", bye: "Bye" }, de: { hello: "Hello", bye: "Bye" } },
    };

    applyTranslations(
        data,
        {
            de: {
                "app-models-weapon-1-name": "Schwert",
                "app-models-weapon-1-specialname": "Spezial",
                "app-models-weapon-1-talent-0-name": "Reihe",
                "app-models-weapon-1-talent-0-1-description": "Option",
                "app-models-armour-2-name": "Helm DE",
                "app-models-perk-3-effect": "Effekt",
                "app-models-lanterncore-4-activetitle": "Titel",
                "app-models-lanterncore-4-active": "Beschreibung",
                "app-models-build-5-name": "Bau",
                hello: "Hallo",
            },
        },
        { de: { total: 10, translated: 5, approved: 1, progress: 50 } },
    );

    const w = data.weapons[1];
    expect([w.name.de, w.special.name.de, w.special.description.de]).toEqual(["Schwert", "Spezial", "Desc"]);
    expect([w.talents[0].name.de, w.talents[0].options[1].description.de]).toEqual(["Reihe", "Option"]);
    expect(data.armours[2].name.de).toBe("Helm DE");
    expect([data.perks[3].name.de, data.perks[3].effect.de]).toEqual(["Acidic", "Effekt"]);
    expect(data.lanternCores[4].active).toEqual({
        title: { de: "Titel", en: "T" },
        description: { de: "Beschreibung", en: "D" },
    });
    expect(data.builds[0].name.de).toBe("Bau");
    expect(data.i18n.de).toEqual({ hello: "Hallo", bye: "Bye" });
    expect(data.i18n.__stats.de.progress).toBe(50);
});
