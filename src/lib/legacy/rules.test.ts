import { expect, test } from "vitest";
import { elementalAffinities, slotsTake } from "./rules";
import type { LegacyArmour } from "./types";

const armour = (element: string | null, weakness: string | null) => ({ element, weakness }) as LegacyArmour;

test("each armour piece adds its strength and subtracts its weakness", () => {
    expect(
        elementalAffinities([armour("frost", "blaze"), armour("frost", "shock"), armour(null, null), undefined]),
    ).toStrictEqual({ frost: 2, blaze: -1, shock: -1 });
});

test("a strength and a weakness of the same element cancel out to zero", () => {
    expect(elementalAffinities([armour("terra", null), armour("umbral", "terra")])).toStrictEqual({
        terra: 0,
        umbral: 1,
    });
});

test("prismatic slots take any cell type that has no dedicated slot left", () => {
    expect(slotsTake(["brutality", "prismatic"], ["finesse"])).toBe(true);
    expect(slotsTake(["brutality", "prismatic"], ["brutality", "finesse"])).toBe(true);
    expect(slotsTake(["brutality", "insight"], ["finesse"])).toBe(false);
    expect(slotsTake(["prismatic"], ["finesse", "insight"])).toBe(false);
    expect(slotsTake([], [])).toBe(true);
});
