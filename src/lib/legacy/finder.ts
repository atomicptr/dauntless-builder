import type { PerkSet, PerkType } from "$lib/data/types";
import { whitelistKey, type WhitelistedItems } from "$lib/finder/initial";
import { armourTypeValues, perkTypeValues } from "$lib/data/types";
import { cellSlots, itemPerks } from "./rules";
import type { CellSlot, LegacyBuild, LegacyCell, LegacyData, LegacySystem } from "./types";

const cellTypes: CellSlot[] = [...perkTypeValues, "prismatic"];
const slotNames = ["weapon", ...armourTypeValues] as const;
type SlotName = (typeof slotNames)[number];

interface Variant {
    ids: number[];
    perks: number[];
    cells: CellSlot[];
}

export interface CellDemand {
    type: PerkType;
    cells: number;
}

export const cellDemand = (remaining: number[], types: PerkType[], maxCellValues: number[]): CellDemand[] =>
    remaining.map((rem, i) => ({
        type: types[i],
        cells: rem <= 0 ? 0 : maxCellValues[i] > 0 ? Math.ceil(rem / maxCellValues[i]) : Number.POSITIVE_INFINITY,
    }));

const totalCells = (demand: CellDemand[]) => demand.reduce((acc, d) => acc + d.cells, 0);

export const cellsFit = (demand: CellDemand[], slotCounts: number[]): boolean => {
    let overflow = 0;
    for (const [t, type] of cellTypes.slice(0, -1).entries()) {
        const needed = demand.filter((d) => d.type === type).reduce((acc, d) => acc + d.cells, 0);
        overflow += Math.max(0, needed - slotCounts[t]);
    }

    return overflow <= slotCounts[slotCounts.length - 1];
};

const countCells = (counts: number[], cells: CellSlot[], sign: 1 | -1) => {
    for (const cell of cells) {
        counts[cellTypes.indexOf(cell)] += sign;
    }
};

const variantsFor = (items: { id: number; perks: PerkSet; cells: CellSlot[] }[], selected: number[]): Variant[] => {
    const byKey = new Map<string, Variant>();
    for (const item of items) {
        const perks = selected.map((perk) => item.perks[perk] ?? 0);
        const key = `${perks}|${item.cells}`;
        const variant = byKey.get(key) ?? { ids: [], perks, cells: item.cells };
        variant.ids.push(item.id);
        byKey.set(key, variant);
    }

    const points = (v: Variant) => v.perks.reduce((a, b) => a + b, 0);
    return [...byKey.values()].sort((a, b) => points(b) - points(a));
};

const perkCells = (data: LegacyData, perk: number) => Object.values(data.cells).filter((c) => c.perk === perk);
const maxValue = (cells: LegacyCell[]) => Math.max(0, ...cells.map((c) => c.value));
const slotItems = (data: LegacyData, slot: SlotName, whitelist: WhitelistedItems) => {
    const allowed = whitelist[whitelistKey[slot]];
    const items =
        slot === "weapon"
            ? Object.values(data.weapons).map((w) => ({ id: w.id, perks: itemPerks(w, w.max_level), cells: w.cells }))
            : Object.values(data.armours)
                  .filter((a) => a.type === slot)
                  .map((a) => ({ id: a.id, perks: itemPerks(a, a.max_level), cells: a.cell ? [a.cell] : [] }));
    return allowed.length === 0 ? items : items.filter((item) => allowed.includes(item.id));
};

const finderLantern = (data: LegacyData) =>
    Object.values(data.lanterns).find((l) => l.name.en === "Shrike's Zeal") ??
    Object.values(data.lanterns).find((l) => l.cell) ??
    null;

const assignCells = (data: LegacyData, build: LegacyBuild, selected: number[], remaining: number[]) => {
    const types = cellSlots(data, build);
    const slots = (["weapon", ...armourTypeValues, "lantern"] as const)
        .flatMap((name) => types[name].map((type, i) => ({ slot: build[name], i, type })))
        .filter((s) => s.type);

    const wanted = selected.flatMap((perk, p) => {
        const cells = perkCells(data, perk);
        const max = maxValue(cells);
        const pieces: number[] = [];
        for (let left = remaining[p]; left > 0; left -= max) {
            pieces.push(cells.find((c) => c.value === Math.min(max, left))?.id ?? 0);
        }

        return pieces.map((id) => ({ id, type: data.cells[id]?.slot }));
    });

    for (const prismatic of [false, true]) {
        for (const cell of wanted.filter((c) => c.id !== 0)) {
            const target = slots.find(
                (s) => s.slot.cells[s.i] === 0 && (prismatic ? s.type === "prismatic" : s.type === cell.type),
            );
            if (target) {
                target.slot.cells[target.i] = cell.id;
                cell.id = 0;
            }
        }
    }
};

export const findLegacyBuilds = (
    system: LegacySystem,
    selectedPerks: number[],
    whitelist: WhitelistedItems,
    maxBuilds = 50,
    levels: Record<number, number> = {},
): LegacyBuild[] => {
    const { data } = system;
    const selected = selectedPerks.filter((perk) => perk in data.perks);
    const types = selected.map((perk) => data.perks[perk].type);
    const maxCellValues = selected.map((perk) => maxValue(perkCells(data, perk)));
    const lantern = finderLantern(data);
    const variants = slotNames.map((slot) => variantsFor(slotItems(data, slot, whitelist), selected));

    const remaining = selected.map((perk) => levels[perk] ?? data.perks[perk].threshold);
    const counts = cellTypes.map(() => 0);
    countCells(counts, lantern?.cell ? [lantern.cell] : [], 1);

    // a variant saves at most ceil(points / max cell value) cells per perk and adds its own cell slots
    const cellValue = (v: Variant) => v.cells.length + totalCells(cellDemand(v.perks, types, maxCellValues));
    const bestFrom = slotNames.map((_, depth) =>
        variants.slice(depth).reduce(
            (acc, slot) => ({
                perks: acc.perks.map((p, i) => p + Math.max(0, ...slot.map((v) => v.perks[i]))),
                cells: acc.cells + Math.max(0, ...slot.map((v) => v.cells.length)),
                value: acc.value + Math.max(0, ...slot.map(cellValue)),
            }),
            { perks: selected.map(() => 0), cells: 0, value: 0 },
        ),
    );
    const reachable = (depth: number) => {
        const best = bestFrom[depth];
        const needed = totalCells(cellDemand(remaining, types, maxCellValues));
        if (needed > counts.reduce((a, b) => a + b, 0) + best.value) {
            return false;
        }

        const rest = remaining.map((r, i) => r - best.perks[i]);
        const optimisticCounts = counts.with(-1, counts[counts.length - 1] + best.cells);
        return cellsFit(cellDemand(rest, types, maxCellValues), optimisticCounts);
    };

    const chosen: Variant[] = [];
    const found: { variants: Variant[]; remaining: number[] }[] = [];
    const dead = new Set<string>();

    const search = (depth: number): boolean => {
        if (found.length >= maxBuilds) {
            return true;
        }

        const key = `${depth}|${remaining}|${counts}`;
        if (dead.has(key)) {
            return false;
        }

        let any = false;
        if (depth === slotNames.length) {
            any = cellsFit(cellDemand(remaining, types, maxCellValues), counts);
            if (any) {
                found.push({ variants: [...chosen], remaining: [...remaining] });
            }
        } else if (reachable(depth)) {
            const done = remaining.every((r) => r <= 0);
            const free = variants[depth].filter((v) => v.perks.every((p) => p === 0));

            for (const variant of done && free.length > 0 ? free : variants[depth]) {
                const before = [...remaining];
                for (const [i, p] of variant.perks.entries()) {
                    remaining[i] = Math.max(0, remaining[i] - p);
                }

                countCells(counts, variant.cells, 1);
                chosen.push(variant);
                any = search(depth + 1) || any;
                chosen.pop();
                countCells(counts, variant.cells, -1);
                remaining.splice(0, remaining.length, ...before);

                if (found.length >= maxBuilds) {
                    break;
                }
            }
        }

        if (!any) {
            dead.add(key);
        }

        return any;
    };

    search(0);

    const builds: LegacyBuild[] = [];
    for (const result of found) {
        for (const ids of combinations(result.variants.map((v) => v.ids))) {
            if (builds.length >= maxBuilds) {
                return builds;
            }

            const build = system.empty();
            const weapon = data.weapons[ids[0]];
            build.weapon = { ...build.weapon, id: weapon.id, level: weapon.max_level };
            for (const [i, type] of armourTypeValues.entries()) {
                const armour = data.armours[ids[i + 1]];
                build[type] = { ...build[type], id: armour.id, level: armour.max_level };
            }

            build.lantern = { ...build.lantern, id: lantern?.id ?? 0 };
            assignCells(data, build, selected, result.remaining);
            builds.push(build);
        }
    }

    return builds;
};

function* combinations(slots: number[][], prefix: number[] = []): Generator<number[]> {
    if (prefix.length === slots.length) {
        yield prefix;
        return;
    }

    for (const id of slots[prefix.length]) {
        yield* combinations(slots, [...prefix, id]);
    }
}

export const findLegacyAvailablePerks = (
    system: LegacySystem,
    selectedPerks: number[],
    requestedPerks: number[],
    whitelist: WhitelistedItems,
    levels: Record<number, number> = {},
): number[] =>
    requestedPerks.filter(
        (perk) => findLegacyBuilds(system, [...new Set([...selectedPerks, perk])], whitelist, 1, levels).length > 0,
    );
