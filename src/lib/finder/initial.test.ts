import { expect, test } from "vitest";
import { sqids } from "$lib/sqids";
import { finderDefaultData, finderPageDataDeserialize, finderPageDataSerialize } from "./initial";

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
