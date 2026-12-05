import weapons from "$lib/static/unforged/weapons.json";
import armours from "$lib/static/unforged/armours.json";
import perks from "$lib/static/unforged/perks.json";
import cells from "$lib/static/unforged/cells.json";
import parts from "$lib/static/unforged/parts.json";
import lanterns from "$lib/static/unforged/lanterns.json";
import omnicells from "$lib/static/unforged/omnicells.json";
import { unforgedCodec } from "./codecs";
import type { LegacyData, LegacySystem } from "./types";

export const unforged: LegacySystem = {
    id: "unforged",
    base: "/unforged",
    data: { weapons, armours, perks, cells, parts, lanterns, omnicells } as unknown as LegacyData,
    partLayout: (weapon) => {
        if (weapon.modular) {
            return ["barrel", "chamber", "grip", "prism", "mod"];
        }

        if (weapon.type === "ostian_repeaters") {
            return [null, null, null, null, "mod"];
        }

        return [weapon.restrict_specials ? null : "special", "mod", null, null, null];
    },
    levelLabel: (level) => (level > 0 ? `+${level}` : ""),
    ...unforgedCodec,
};
