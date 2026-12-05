import { expect, test } from "vitest";
import { armourTypeValues } from "$lib/data/types";
import { finderDefaultData, whitelistKey } from "$lib/finder/initial";
import { cellDemand, cellsFit, findLegacyAvailablePerks, findLegacyBuilds } from "./finder";
import { reforged } from "./reforged";
import { unforged } from "./unforged";
import { legacyBuildPerks, validateLegacy } from "./rules";
import type { LegacySystem } from "./types";

const noFilter = () => finderDefaultData().items;

test("cell demand rounds up to cells of the perk's maximum value", () => {
    expect(cellDemand([6, 0, 4], ["finesse", "insight", "alacrity"], [3, 3, 3])).toStrictEqual([
        { type: "finesse", cells: 2 },
        { type: "insight", cells: 0 },
        { type: "alacrity", cells: 2 },
    ]);
    expect(cellDemand([1], ["finesse"], [0])[0].cells).toBe(Number.POSITIVE_INFINITY);
});

test("typed cell slots only take their own type, prismatic ones take the rest", () => {
    // order: alacrity, brutality, finesse, fortitude, insight, prismatic
    const finesse2 = [{ type: "finesse" as const, cells: 2 }];
    expect(cellsFit(finesse2, [0, 0, 2, 0, 0, 0])).toBe(true);
    expect(cellsFit(finesse2, [0, 0, 1, 0, 0, 1])).toBe(true);
    expect(cellsFit(finesse2, [2, 0, 1, 0, 0, 0])).toBe(false);
    expect(cellsFit([{ type: "finesse", cells: Number.POSITIVE_INFINITY }], [0, 0, 0, 0, 0, 9])).toBe(false);
    expect(cellsFit([], [0, 0, 0, 0, 0, 0])).toBe(true);
});

const expectValidBuilds = (system: LegacySystem, perks: number[], min: number, levels: Record<number, number> = {}) => {
    const builds = findLegacyBuilds(system, perks, noFilter(), 50, levels);
    expect(builds.length).toBeGreaterThanOrEqual(min);
    for (const build of builds) {
        expect(validateLegacy(system, build)).toStrictEqual(build);
        const perkSet = legacyBuildPerks(system.data, build);
        for (const perk of perks) {
            expect(perkSet[perk] ?? 0).toBeGreaterThanOrEqual(levels[perk] ?? system.data.perks[perk].threshold);
        }
    }

    return builds;
};

const perkId = (system: LegacySystem, name: string) =>
    Object.values(system.data.perks).find((p) => p.name?.en === name)?.id ?? 0;

test("finds valid Reforged builds", () => {
    expectValidBuilds(reforged, [perkId(reforged, "Evasion")], 50);
    expectValidBuilds(
        reforged,
        ["Evasion", "Conditioning", "Aetherborne"].map((n) => perkId(reforged, n)),
        50,
    );
    expect(findLegacyBuilds(reforged, [], noFilter(), 3)).toHaveLength(3);
});

test("finds valid Unforged builds", () => {
    expectValidBuilds(
        unforged,
        ["Evasion", "Conditioning"].map((n) => perkId(unforged, n)),
        50,
    );
});

test("respects the item whitelist", () => {
    const whitelist = noFilter();
    const weapon = Object.values(reforged.data.weapons).find((w) => w.cells.length === 2) as { id: number };
    whitelist.weapons = [weapon.id];
    const builds = findLegacyBuilds(reforged, [perkId(reforged, "Evasion")], whitelist);
    expect(builds.length).toBeGreaterThan(0);
    expect(builds.every((b) => b.weapon.id === weapon.id)).toBe(true);
});

test("more perks than cells and items can carry are unavailable", () => {
    const perks = Object.values(reforged.data.perks).map((p) => p.id);
    const available = findLegacyAvailablePerks(reforged, [], perks, noFilter());
    expect(available.toSorted()).toStrictEqual(perks.toSorted());

    const tooMany = perks.slice(0, 10);
    expect(findLegacyBuilds(reforged, tooMany, noFilter())).toHaveLength(0);
    expect(findLegacyAvailablePerks(reforged, tooMany.slice(0, 9), [tooMany[9]], noFilter())).toStrictEqual([]);
});

test("slots whose only allowed items add more of a covered perk still get filled", () => {
    const evasion = perkId(reforged, "Evasion");
    const armours = Object.values(reforged.data.armours).filter((a) => (a.stats.at(-1)?.perks[evasion] ?? 0) > 0);
    const whitelist = noFilter();
    for (const type of armourTypeValues) {
        const key = whitelistKey[type];
        const ids = armours.filter((a) => a.type === type).map((a) => a.id);
        expect(ids.length).toBeGreaterThan(0);
        whitelist[key] = ids.slice(0, 1);
    }

    expect(findLegacyBuilds(reforged, [evasion], whitelist).length).toBeGreaterThan(0);
    expect(findLegacyAvailablePerks(reforged, [], [evasion], whitelist)).toStrictEqual([evasion]);
});

test("perks can be requested at +3, which allows more perks than +6", () => {
    // greedily add perks while +6 builds exist, then find one more that only fits at +3
    const all = Object.values(reforged.data.perks).map((p) => p.id);
    const full = all.reduce<number[]>(
        (acc, p) => (findLegacyBuilds(reforged, [...acc, p], noFilter(), 1).length > 0 ? [...acc, p] : acc),
        [],
    );
    const half = Object.fromEntries(all.map((p) => [p, 3]));
    const extra = all.find(
        (p) => !full.includes(p) && findLegacyBuilds(reforged, [...full, p], noFilter(), 1, half).length,
    );
    expect(extra).toBeDefined();
    expectValidBuilds(reforged, [...full, extra as number], 1, half);
});
