import { expect, test } from "vitest";
import Hashids from "hashids";
import { BuildFlags } from "$lib/build/Build";
import { reforgedUpgrade } from "./codecs";
import { reforged } from "./reforged";
import { unforged } from "./unforged";
import { legacyBuildPerks, validateLegacy } from "./rules";
import type { LegacyBuild, LegacySystem } from "./types";

const hashids = new Hashids("spicy");

const roundTrips = (system: LegacySystem, build: LegacyBuild) =>
    expect(system.deserialize(system.serialize(build))).toStrictEqual(build);

test("a known Reforged build decodes to the right items", () => {
    const build = reforged.deserialize("axfWTxZIOCKVimPCjcWtgT0Sm5I3C08fdPcpCE2Urbc2CjmHzjhnCvOc7SPNtw") as LegacyBuild;
    expect(reforged.data.weapons[build.weapon.id].name.en).toBe("Incinerator's Song");
    expect(build.weapon.level).toBe(2);
    expect(Object.keys(legacyBuildPerks(reforged.data, build)).length).toBeGreaterThan(0);
});

test("Reforged upgrade chain", () => {
    const v6 = [6, 0, 133, 1, 117, 99, 5, 2, 0, 7, 109, 1, 108, 75, 1, 87, 89, 1, 69, 107, 1, 186, 7, 105, 1];
    expect(reforgedUpgrade(v6)).toStrictEqual([8, ...v6.slice(1)]);
    expect(reforgedUpgrade([7, ...v6.slice(1)])).toStrictEqual([8, ...v6.slice(1)]);

    expect(reforgedUpgrade([5, ...v6.slice(2)])).toStrictEqual([8, ...v6.slice(1)]);

    const v4 = [4, 27, 9, 1, 2, 3, 4, 5, 6, 7, 8, ...Array(14).fill(0), 11];
    expect(reforgedUpgrade(v4)).toStrictEqual([
        8,
        BuildFlags.UpgradedBuild,
        169,
        0,
        0,
        0,
        4,
        5,
        8,
        7,
        ...Array(14).fill(0),
        11,
    ]);

    expect(reforgedUpgrade([1, 2, 3])).toBeNull();
    expect(reforgedUpgrade([8, 0, 1])).toBeNull();
    expect(reforgedUpgrade([])).toBeNull();
});

test("Reforged rejects garbage", () => {
    expect(reforged.deserialize("hello")).toBeNull();
    expect(reforged.deserialize("")).toBeNull();
});

test("Unforged v3 and v2 builds decode", () => {
    const weapon = Number(Object.keys(unforged.data.weapons)[0]);
    const head = Object.values(unforged.data.armours).find((a) => a.type === "head")?.id ?? 0;
    const v3 = [3, weapon, 10, 0, 0, 0, 0, 0, 0, 0, 0, head, 15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const build = unforged.deserialize(hashids.encode(v3)) as LegacyBuild;
    expect(build.weapon).toStrictEqual({ id: weapon, level: 10, cells: [0, 0], parts: [0, 0, 0, 0, 0], bond: 0 });
    expect(build.head).toStrictEqual({ id: head, level: 15, cells: [0] });
    roundTrips(unforged, build);

    const v2 = [2, weapon, 10, 0, 0, 0, 9, 0, 9, 0, 9, 0, 9, 0, 9, 0, 9, head, 15, 0, ...Array(11).fill(0)];
    expect(unforged.deserialize(hashids.encode(v2))).toStrictEqual(build);

    expect(unforged.deserialize(hashids.encode([3, 1, 2]))).toBeNull();
});

test("validation drops what does not fit", () => {
    const data = reforged.data;
    const weapon = Object.values(data.weapons).find((w) => !w.cells.includes("prismatic") && w.cells.length === 2);
    const armour = Object.values(data.armours).find((a) => a.type === "head" && a.cell);
    const wrongCell = Object.values(data.cells).find((c) => !weapon?.cells.includes(c.slot) && c.slot !== armour?.cell);
    const torso = Object.values(data.armours).find((a) => a.type === "torso");
    if (!weapon || !armour || !wrongCell || !torso) {
        throw new Error("fixture items missing");
    }

    const build = reforged.empty();
    build.weapon = { id: weapon.id, level: 5, cells: [wrongCell.id, 0], parts: [99999, 0, 0], bond: weapon.id };
    build.head = { id: armour.id, level: 2, cells: [wrongCell.id] };
    build.arms = { id: torso.id, level: 2, cells: [0] };

    const valid = validateLegacy(reforged, build);
    expect(valid.weapon).toStrictEqual({
        id: weapon.id,
        level: weapon.max_level,
        cells: [0, 0],
        parts: [0, 0, 0],
        bond: 0,
    });

    expect(valid.head.cells).toStrictEqual([0]);
    expect(valid.arms.id).toBe(0);
    expect(valid.flags & BuildFlags.InvalidBuild).toBe(BuildFlags.InvalidBuild);
    expect(validateLegacy(reforged, reforged.empty())).toStrictEqual(reforged.empty());
});

test("weapons without cells keep both cell positions and round-trip", () => {
    for (const system of [reforged, unforged]) {
        const weapon = Object.values(system.data.weapons).find((w) => w.cells.length === 0);
        if (!weapon) {
            throw new Error("no weapon without cells");
        }

        const build = system.empty();
        build.weapon = { ...build.weapon, id: weapon.id, level: weapon.max_level };
        const valid = validateLegacy(system, build);
        expect(valid.weapon.cells).toStrictEqual([0, 0]);
        roundTrips(system, valid);
    }

    const v4 = [4, 27, 9, 1, 2, 3, 4, 5, 6, 7, 8, ...Array(14).fill(0), 11];
    const upgraded = validateLegacy(reforged, reforged.deserialize(hashids.encode(v4)) as LegacyBuild);
    expect(upgraded.weapon.id).toBe(169);
    roundTrips(reforged, upgraded);
});
