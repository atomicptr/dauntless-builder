import armours from "$lib/static/awakened/armours.json";
import lanternCores from "$lib/static/awakened/lantern-cores.json";
import perks from "$lib/static/awakened/perks.json";
import weapons from "$lib/static/awakened/weapons.json";
import { buildFinderData } from "$lib/finder/finder-data";
import type { Armour, LanternCore, Perk, Weapon } from "./types";

type ById<T> = { [id: string]: T };

export const weaponsById = weapons as unknown as ById<Weapon>;
export const armoursById = armours as unknown as ById<Armour>;
export const perksById = perks as unknown as ById<Perk>;
export const lanternCoresById = lanternCores as unknown as ById<LanternCore>;
export const armourFinderData = buildFinderData(armoursById);
