import { expect, test } from "vitest";
import { sortPerkSet } from "./levels";
import type { Perk } from "./types";

const perk = (id: number, name: string, threshold: number): Perk => ({
    id,
    name: { en: name },
    type: "insight",
    effect: { en: "" },
    values: [],
    threshold,
});

test("completed perks come first, each group alphabetically, regardless of id order", () => {
    const perks = {
        1: perk(1, "Zeal", 6),
        2: perk(2, "Aegis", 6),
        3: perk(3, "Medic", 2),
        30: perk(30, "Bloodless", 6),
    };
    expect(sortPerkSet(perks, { 1: 6, 2: 3, 3: 2, 30: 1, 99: 4 })).toStrictEqual([
        ["3", 2],
        ["1", 6],
        ["2", 3],
        ["30", 1],
    ]);
});
