import { BuildFlags } from "$lib/build/Build";
import { mergePerksArray } from "$lib/data/levels";
import { armourTypeValues, type Element, type Perk, type PerkSet, type PerkType } from "$lib/data/types";
import type {
    CellSlot,
    LegacyArmour,
    LegacyBuild,
    LegacyCell,
    LegacyData,
    LegacyItemSlot,
    LegacyPerk,
    LegacySystem,
    LevelEffects,
    LevelStats,
} from "./types";

const atLevel = <T extends { min_level: number }>(entries: T[], level: number): T | null =>
    entries.filter((e) => e.min_level <= level).at(-1) ?? null;

export const itemPerks = (item: { stats: LevelStats[] } | null | undefined, level: number): PerkSet =>
    (item && atLevel(item.stats, level)?.perks) ?? {};

export const itemEffects = (item: { effects: LevelEffects[] } | null | undefined, level: number) =>
    (item && atLevel(item.effects, level)?.effects) ?? [];

export const cellFits = (slot: CellSlot | null | undefined, cell: LegacyCell | undefined): boolean =>
    !!slot && !!cell && (slot === "prismatic" || slot === cell.slot);

export const cellPerks = (data: LegacyData, cellIds: number[]): PerkSet =>
    mergePerksArray(
        cellIds.filter((id) => id in data.cells).map((id) => ({ [data.cells[id].perk]: data.cells[id].value })),
    );

export const cellSlots = (data: LegacyData, build: LegacyBuild) => ({
    weapon: data.weapons[build.weapon.id]?.cells ?? [],
    head: [data.armours[build.head.id]?.cell ?? null],
    torso: [data.armours[build.torso.id]?.cell ?? null],
    arms: [data.armours[build.arms.id]?.cell ?? null],
    legs: [data.armours[build.legs.id]?.cell ?? null],
    lantern: [data.lanterns[build.lantern.id]?.cell ?? null],
});

export const slotsTake = (slots: CellSlot[], wanted: PerkType[]): boolean => {
    const free = [...slots];
    const unmatched = wanted.filter((type) => {
        const index = free.indexOf(type);
        if (index === -1) {
            return true;
        }

        free.splice(index, 1);
        return false;
    });

    return unmatched.length <= free.filter((slot) => slot === "prismatic").length;
};

export const elementalAffinities = (armours: (LegacyArmour | undefined)[]): Partial<Record<Element, number>> => {
    const affinities: Partial<Record<Element, number>> = {};
    for (const armour of armours) {
        if (armour?.element) {
            affinities[armour.element] = (affinities[armour.element] ?? 0) + 1;
        }

        if (armour?.weakness) {
            affinities[armour.weakness] = (affinities[armour.weakness] ?? 0) - 1;
        }
    }

    return affinities;
};

export const levelRange = (items: { min_level: number; max_level: number }[]) => ({
    min: Math.min(...items.map((i) => i.min_level)),
    max: Math.max(...items.map((i) => i.max_level)),
});

export const legacyBuildPerks = (data: LegacyData, build: LegacyBuild): PerkSet =>
    mergePerksArray([
        itemPerks(data.weapons[build.weapon.id], build.weapon.level),
        itemPerks(data.weapons[build.weapon.bond], build.weapon.level),
        ...armourTypeValues.map((type) => itemPerks(data.armours[build[type].id], build[type].level)),
        cellPerks(
            data,
            [build.weapon, ...armourTypeValues.map((type) => build[type]), build.lantern].flatMap((s) => s.cells),
        ),
    ]);

export const perkRank = (perk: Perk, amount: number) =>
    "ranks" in perk ? ((perk as LegacyPerk).ranks[Math.min(amount, 6) - 1] ?? null) : null;

export const clamp = (level: number, item: { min_level: number; max_level: number }) =>
    Math.min(Math.max(level, item.min_level), item.max_level);

export const validateLegacy = (system: LegacySystem, input: LegacyBuild): LegacyBuild => {
    const { data } = system;
    const build = structuredClone(input);
    let invalid = false;
    const check = <T>(ok: boolean, fallback: T, current: T): T => {
        invalid ||= !ok;
        return ok ? current : fallback;
    };

    const fixCells = (slot: LegacyItemSlot, slots: (CellSlot | null)[]) => {
        slot.cells = slots.map((s, i) =>
            check(!slot.cells[i] || cellFits(s, data.cells[slot.cells[i]]), 0, slot.cells[i] ?? 0),
        );
    };

    const weapon = data.weapons[build.weapon.id];
    invalid ||= !!build.weapon.id && !weapon;

    if (weapon) {
        build.weapon.level = clamp(build.weapon.level, weapon);
        const parts = data.parts[weapon.type] ?? {};
        const layout = system.partLayout(weapon);
        build.weapon.parts = layout.map((slot, i) => {
            const id = build.weapon.parts[i] ?? 0;
            return check(!id || (slot !== null && parts[id]?.slot === slot), 0, id);
        });

        const bond = data.weapons[build.weapon.bond];
        const bondOk =
            !build.weapon.bond ||
            (!!bond && !!weapon.bond && bond.type === weapon.type && bond.element === weapon.bond && !bond.exotic);
        build.weapon.bond = check(bondOk, 0, build.weapon.bond);
    } else {
        build.weapon = system.empty().weapon;
    }

    fixCells(
        build.weapon,
        [0, 1].map((i) => weapon?.cells[i] ?? null),
    );

    for (const type of armourTypeValues) {
        const armour = data.armours[build[type].id];
        invalid ||= !!build[type].id && armour?.type !== type;
        if (armour?.type === type) {
            build[type].level = clamp(build[type].level, armour);
            fixCells(build[type], [armour.cell]);
        } else {
            build[type] = system.empty()[type];
        }
    }

    const lantern = data.lanterns[build.lantern.id];
    build.lantern.id = check(!build.lantern.id || !!lantern, 0, build.lantern.id);
    fixCells(build.lantern, [lantern?.cell ?? null]);

    build.omnicell = check(!build.omnicell || build.omnicell in data.omnicells, 0, build.omnicell);

    if (invalid) {
        build.flags |= BuildFlags.InvalidBuild;
    }

    return build;
};
