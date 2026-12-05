import type {
    ArmourType,
    Element,
    Perk,
    PerkSet,
    PerkType,
    TranslatableString,
    ValuesType,
    WeaponType,
} from "$lib/data/types";

type ById<T> = { [id: string]: T };

export type CellSlot = PerkType | "prismatic";
export type PartSlot = "special" | "mod" | "chamber" | "grip" | "barrel" | "prism";

export interface LevelStats {
    min_level: number;
    perks: PerkSet;
}

export interface UniqueEffect {
    title: TranslatableString | null;
    description: TranslatableString;
    values: ValuesType[];
}

export interface LevelEffects {
    min_level: number;
    effects: UniqueEffect[];
}

interface LeveledItem {
    id: number;
    name: TranslatableString;
    icon: string | null;
    element: Element | null;
    min_level: number;
    max_level: number;
    stats: LevelStats[];
    effects: LevelEffects[];
}

type LevelValues = { [level: number]: number };

export interface LegacyWeapon extends LeveledItem {
    type: WeaponType;
    power: LevelValues;
    cells: CellSlot[];
    bond: Element | null;
    exotic: boolean;
    restrict_specials: boolean;
    modular: boolean;
}

export interface LegacyArmour extends LeveledItem {
    type: ArmourType;
    weakness: Element | null;
    cell: CellSlot | null;
    resistance: LevelValues;
}

export interface LegacyPerk extends Perk {
    ranks: { description: TranslatableString | null; values: ValuesType[] }[];
}

export interface LegacyCell {
    id: number;
    name: TranslatableString;
    icon: null;
    perk: number;
    value: number;
    slot: PerkType;
}

export interface LegacyPart {
    id: number;
    name: TranslatableString;
    icon: string | null;
    slot: PartSlot;
    effect: TranslatableString | null;
    values: ValuesType[];
    element: Element | null;
}

export interface LegacyLantern {
    id: number;
    name: TranslatableString;
    icon: string | null;
    cell: CellSlot | null;
    instant: TranslatableString | null;
    hold: TranslatableString | null;
    values: ValuesType[];
}

export interface LegacyOmnicell {
    id: number;
    name: TranslatableString;
    icon: string | null;
    ability_icon: string | null;
    passive: TranslatableString;
    passive_values: ValuesType[];
    active: TranslatableString;
    active_values: ValuesType[];
}

export interface LegacyData {
    weapons: ById<LegacyWeapon>;
    armours: ById<LegacyArmour>;
    perks: ById<LegacyPerk>;
    cells: ById<LegacyCell>;
    parts: { [weaponType: string]: ById<LegacyPart> };
    lanterns: ById<LegacyLantern>;
    omnicells: ById<LegacyOmnicell>;
}

export interface LegacyItemSlot {
    id: number;
    level: number;
    cells: number[];
}

export interface LegacyBuild {
    flags: number;
    weapon: LegacyItemSlot & { parts: number[]; bond: number };
    head: LegacyItemSlot;
    torso: LegacyItemSlot;
    arms: LegacyItemSlot;
    legs: LegacyItemSlot;
    lantern: LegacyItemSlot;
    omnicell: number;
}

export type LegacySystemId = "reforged" | "unforged";

export interface LegacySystem {
    id: LegacySystemId;
    base: string;
    data: LegacyData;
    partLayout: (weapon: LegacyWeapon) => (PartSlot | null)[];
    levelLabel: (level: number, t: (key: string) => string) => string;
    empty: () => LegacyBuild;
    serialize: (build: LegacyBuild) => string;
    deserialize: (buildId: string) => LegacyBuild | null;
}

export type LegacySlotName = "weapon" | ArmourType | "lantern";

export type LegacyPick =
    | { kind: "weapon" | "bond" | "lantern" | "omnicell" }
    | { kind: "part"; index: number }
    | { kind: "armour"; type: ArmourType }
    | { kind: "cell"; slot: LegacySlotName; index: number };
