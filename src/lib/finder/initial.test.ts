import { expect, test } from "vitest";
import { sqids } from "$lib/sqids";
import {
    finderDefaultData,
    finderPageDataDeserialize,
    finderPageDataSanitize,
    finderPageDataSerialize,
} from "./initial";

test("finder options round-trip, links without weapons keep their old format", () => {
    const data = finderDefaultData();
    data.perks = [3, 1];
    data.items.heads = [7];
    data.items.legs = [9, 10];

    const id = finderPageDataSerialize(data);
    expect(id).toBe(sqids.encode([2, 3, 1, 1, 7, 0, 0, 2, 9, 10]));
    expect(finderPageDataDeserialize(id)).toStrictEqual(data);

    data.items.weapons = [42];
    expect(finderPageDataDeserialize(finderPageDataSerialize(data))).toStrictEqual(data);
});

test("finder options keep partial perk levels, also without a weapon filter", () => {
    const data = finderDefaultData();
    data.perks = [3, 1];
    data.levels = { 3: 3 };
    expect(finderPageDataDeserialize(finderPageDataSerialize(data))).toStrictEqual(data);
});

test("untrusted perk levels are dropped unless the perk is selected, known and below its threshold", () => {
    const data = finderDefaultData();
    data.perks = [1, 2, 3, 9];
    data.levels = { 1: 3, 2: 6, 3: 0, 4: 3, 9: 3 };
    const perks = { 1: { threshold: 6 }, 2: { threshold: 6 }, 3: { threshold: 6 }, 4: { threshold: 6 } };
    expect(finderPageDataSanitize(data, perks, {}, {}).levels).toStrictEqual({ 1: 3 });

    // a truncated level list ignores the dangling perk id
    expect(finderPageDataDeserialize(sqids.encode([1, 5, 0, 0, 0, 0, 0, 3, 5, 3, 7])).levels).toStrictEqual({ 5: 3 });
});
