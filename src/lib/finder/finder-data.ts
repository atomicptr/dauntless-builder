import type { Armour, FinderBasicArmour, FinderData } from "$lib/data/types";

const pathDepth = { head: 3, torso: 2, arms: 3, legs: 2 } as const;

// Ascending perk-id subsets, including the empty one, e.g. [6, 34] -> [], [6], [6, 34], [34].
const subsets = (ids: number[]): number[][] =>
    ids.length === 0 ? [[]] : subsets(ids.slice(1)).flatMap((rest) => [rest, [ids[0], ...rest]]);

// Indexes every armour (at max level) under each perk combination it provides, zero-padded to the slot depth;
// lists are sorted by the first path perk, highest first.
export const buildFinderData = (armours: { [id: string]: Armour }): FinderData => {
    const finderData = { head: {}, torso: {}, arms: {}, legs: {} } as FinderData;
    const leaves = new Map<FinderBasicArmour[], number>();

    for (const armour of Object.values(armours)) {
        const perks = armour.stats.at(-1)?.perks ?? {};
        const depth = pathDepth[armour.type];
        const ids = Object.keys(perks)
            .map(Number)
            .sort((a, b) => a - b);

        for (const subset of subsets(ids).filter((s) => s.length <= depth)) {
            const path = [...subset, ...Array(depth - subset.length).fill(0)];
            // oxlint-disable-next-line typescript/no-explicit-any -- nested perk maps of varying depth
            let node: any = finderData[armour.type];
            for (const key of path.slice(0, -1)) {
                node[key] ??= {};
                node = node[key];
            }
            const last = path[path.length - 1];
            node[last] ??= [];
            const leaf: FinderBasicArmour[] = node[last];
            leaf.push({ id: armour.id, perks });
            leaves.set(leaf, path[0]);
        }
    }

    for (const [leaf, perkId] of leaves) {
        if (perkId !== 0) {
            leaf.sort((a, b) => b.perks[perkId] - a.perks[perkId]);
        }
    }

    return finderData;
};
