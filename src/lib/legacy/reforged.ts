import weapons from "$lib/static/reforged/weapons.json";
import armours from "$lib/static/reforged/armours.json";
import perks from "$lib/static/reforged/perks.json";
import cells from "$lib/static/reforged/cells.json";
import parts from "$lib/static/reforged/parts.json";
import lanterns from "$lib/static/reforged/lanterns.json";
import omnicells from "$lib/static/reforged/omnicells.json";
import { reforgedCodec } from "./codecs";
import type { LegacyData, LegacySystem } from "./types";

export const reforged: LegacySystem = {
    id: "reforged",
    base: "/reforged",
    data: { weapons, armours, perks, cells, parts, lanterns, omnicells } as unknown as LegacyData,
    partLayout: (weapon) =>
        weapon.type === "ostian_repeaters" ? ["chamber", "grip", "mod"] : ["special", "mod", null],
    levelLabel: (level, t) => (level >= 2 ? t("term-power-surged") : ""),
    ...reforgedCodec,
};
