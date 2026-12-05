import type {
    Armour,
    ArmourType,
    Element,
    LanternCore,
    Perk,
    PerkType,
    TranslatableString,
    Weapon,
    WeaponType,
} from "$lib/data/types";
import { searchInTranslatableStrings } from "$lib/utils/search";
import { translatableString } from "$lib/utils/translatable-string";

export interface GenericItem {
    id: number;
    name: TranslatableString | null;
    icon: string | null;
}

export type FilterItem = GenericItem | Weapon | Armour | LanternCore | Perk;

export type FilterFunc = (item: FilterItem) => boolean;

export const applyAll = (items: FilterItem[], funcs: FilterFunc[]) =>
    items.filter((item) => funcs.every((f) => f(item)));

export const filterName = (search: string) => (item: FilterItem) => searchInTranslatableStrings(search, [item.name]);

export const filterWeaponType = (weaponType: WeaponType) => (item: FilterItem) => (item as Weapon).type === weaponType;

export const filterArmourType = (armourType: ArmourType) => (item: FilterItem) => (item as Armour).type === armourType;

export const filterElementType = (element: Element) => (item: FilterItem) =>
    (item as Weapon | Armour).element === element;

export const filterPerkByPerkType = (perkType: PerkType) => (item: FilterItem) => (item as Perk).type === perkType;

export const filterByPerks = (perkIds: number[]) => (item: FilterItem) =>
    (item as Armour).stats.some((stats) => perkIds.some((id) => id in stats.perks));

export const filterItemCompare = (a: FilterItem, b: FilterItem) =>
    translatableString(a.name).localeCompare(translatableString(b.name));

export const elementClass = (item: FilterItem): string =>
    "element" in item && item.element ? `element-border element-border-${item.element}` : "";

export type FilterableItem = GenericItem & { type: string };
