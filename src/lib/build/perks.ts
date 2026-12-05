import { armoursById } from "$lib/data";
import { armourStatsForLevel, getCellPerks, mergePerksArray } from "$lib/data/levels";
import { armourTypeValues, type PerkSet } from "$lib/data/types";
import type { Build } from "./Build";

export const buildPerkSet = (build: Build): PerkSet =>
    mergePerksArray(
        armourTypeValues.flatMap((type) => [
            armourStatsForLevel(armoursById[build[type].id] ?? null, build[type].level) ?? {},
            getCellPerks(build[type].cells),
        ]),
    );
