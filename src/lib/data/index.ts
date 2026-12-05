import armours from "$lib/static/armours.json";
import builds from "$lib/static/builds.json";
import lanternCores from "$lib/static/lantern-cores.json";
import perks from "$lib/static/perks.json";
import weapons from "$lib/static/weapons.json";
import { buildFinderData } from "$lib/finder/finder-data";
import type { Armour, Build, LanternCore, Perk, Weapon } from "./types";

type ById<T> = { [id: string]: T };

export const weaponsById = weapons as unknown as ById<Weapon>;
export const armoursById = armours as unknown as ById<Armour>;
export const perksById = perks as unknown as ById<Perk>;
export const lanternCoresById = lanternCores as unknown as ById<LanternCore>;
export const metaBuilds = builds as unknown as Build[];
export const armourFinderData = buildFinderData(armoursById);
