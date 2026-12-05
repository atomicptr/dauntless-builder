import { sqids } from "$lib/sqids";

export interface WhitelistedItems {
    heads: number[];
    torsos: number[];
    arms: number[];
    legs: number[];
    weapons: number[];
}

export interface FinderInitialData {
    perks: number[];
    items: WhitelistedItems;
}

export const finderDefaultData = (): FinderInitialData => ({
    perks: [],
    items: {
        heads: [],
        torsos: [],
        arms: [],
        legs: [],
        weapons: [],
    },
});

const listKeys = ["heads", "torsos", "arms", "legs", "weapons"] as const;

export const whitelistKey = { weapon: "weapons", head: "heads", torso: "torsos", arms: "arms", legs: "legs" } as const;

export const finderPageDataSerialize = (pageData: FinderInitialData) =>
    sqids.encode([
        pageData.perks.length,
        ...pageData.perks,
        ...listKeys
            .filter((key) => key !== "weapons" || pageData.items.weapons.length > 0)
            .flatMap((key) => [pageData.items[key].length, ...pageData.items[key]]),
    ]);

export const finderPageDataDeserialize = (data: string) => {
    const res = sqids.decode(data);
    const take = () => res.splice(0, res.shift() ?? 0);

    const finderData = finderDefaultData();
    finderData.perks = take();
    for (const key of listKeys) {
        finderData.items[key] = take();
    }

    return finderData;
};

export const finderPageDataSanitize = (
    data: FinderInitialData,
    perks: object,
    armours: object,
    weapons: object,
): FinderInitialData => ({
    perks: data.perks.filter((id) => id in perks),
    items: {
        heads: data.items.heads.filter((id) => id in armours),
        torsos: data.items.torsos.filter((id) => id in armours),
        arms: data.items.arms.filter((id) => id in armours),
        legs: data.items.legs.filter((id) => id in armours),
        weapons: data.items.weapons.filter((id) => id in weapons),
    },
});
