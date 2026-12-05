import { expect, test } from "vitest";
import type { Armour } from "$lib/data/types";
import { buildFinderData } from "./finder-data";

const armour = (id: number, type: Armour["type"], perks: { [id: string]: number }): Armour => ({
    id,
    name: null,
    type,
    icon: null,
    element: "blaze",
    cell_slots: 0,
    stats: [
        { min_level: 1, perks: {} },
        { min_level: 20, perks },
    ],
});

test("indexes armours under every perk combination, sorted by the first perk", () => {
    const data = buildFinderData({
        1: armour(1, "torso", { 6: 2, 34: 3 }),
        2: armour(2, "torso", { 6: 3, 34: 2 }),
        3: armour(3, "head", { 6: 2, 34: 3, 72: 2 }),
    });

    expect(data.torso[6][34].map((a) => a.id)).toStrictEqual([2, 1]);
    expect(data.torso[34][0].map((a) => a.id)).toStrictEqual([1, 2]);
    expect(data.torso[0][0].map((a) => a.id)).toStrictEqual([1, 2]);
    expect(Object.keys(data.torso).sort()).toStrictEqual(["0", "34", "6"]);
    expect(data.head[6][34][72][0].perks).toStrictEqual({ 6: 2, 34: 3, 72: 2 });
    expect(Object.keys(data.head[6])).toStrictEqual(["0", "34", "72"]);
    expect(data.head[34][72][0].map((a) => a.id)).toStrictEqual([3]);
});
