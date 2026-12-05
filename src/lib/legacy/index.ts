import type { LegacySystem, LegacySystemId } from "./types";

export const legacySystemIds: LegacySystemId[] = ["reforged", "unforged"];

export const legacySystemEntries = () => legacySystemIds.map((system) => ({ system }));

export const loadLegacySystem = async (id: LegacySystemId): Promise<LegacySystem> =>
    id === "reforged" ? (await import("./reforged")).reforged : (await import("./unforged")).unforged;
