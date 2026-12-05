import Hashids from "hashids";
import Sqids from "sqids";
import { BuildFlags } from "$lib/build/Build";
import type { LegacyBuild } from "./types";

const hashids = new Hashids("spicy");
const sqidsV7 = new Sqids({ alphabet: "MNWboUQG19y_Oja2ZEh4liLfst053FTCkpBVrw~Ix.7dJDnmugeKYS6-vcR8zqHAPX" });
const sqidsV8 = new Sqids({ alphabet: "h1tiFLYU5eO6rSEfg_JdlVHvMz0NToujK9-ncwXp7P24axkRWsAG3bBImyD8CZQq" });

// hashids throws on foreign characters, sqids returns []
const hashidsDecode = (id: string) => {
    try {
        return hashids.decode(id).map(Number);
    } catch {
        return [];
    }
};

const v2ToV3 = (n: number[]) => [3, n[1], n[2], n[3], n[4], n[5], n[7], n[9], n[11], n[13], n[15], ...n.slice(17, 31)];

const reforgedLengths: { [version: number]: number[] } = {
    2: [31],
    3: [25, 26],
    4: [24, 26],
    5: [24],
    6: [25],
    7: [25],
    8: [25],
};

export const reforgedUpgrade = (input: number[]): number[] | null => {
    if (!reforgedLengths[input[0]]?.includes(input.length)) {
        return null;
    }

    let n = input;
    let flags = 0;
    if (n[0] === 2) {
        n = v2ToV3(n);
    }

    if (n[0] === 3) {
        n = [4, ...n.slice(1, 25), 0];
    }

    if (n[0] === 4 && n.length === 24) {
        // a "v4" with 24 numbers was already converted to the v5 layout
        n = [5, ...n.slice(1)];
    }

    if (n[0] === 4) {
        // the old modular Repeater (27) became the Recruit's Repeater (169)
        const r = n[1] === 27;
        flags |= r ? BuildFlags.UpgradedBuild : 0;
        n = [
            5,
            r ? 169 : n[1],
            r ? 0 : n[2],
            r ? 0 : n[3],
            r ? 0 : n[4],
            r ? n[6] : n[5],
            r ? n[7] : n[6],
            r ? n[10] : n[7],
            n[9],
            ...n.slice(11, 26),
        ];
    }

    if (n[0] === 5) {
        n = [6, 0, ...n.slice(1)];
    }

    return [8, n[1] | flags, ...n.slice(2)];
};

const reforgedDecode = (id: string): number[] => {
    const hashed = hashidsDecode(id);
    if (hashed.length > 8) {
        return hashed;
    }

    const v7 = sqidsV7.decode(id);
    return v7.length > 8 ? v7 : sqidsV8.decode(id);
};

const surged = (level: number) => (level >= 2 ? 1 : 0);
const fromSurged = (value: number) => (value >= 1 ? 2 : 1);

export const reforgedCodec = {
    empty: (): LegacyBuild => ({
        flags: 0,
        weapon: { id: 0, level: 2, cells: [0, 0], parts: [0, 0, 0], bond: 0 },
        head: { id: 0, level: 2, cells: [0] },
        torso: { id: 0, level: 2, cells: [0] },
        arms: { id: 0, level: 2, cells: [0] },
        legs: { id: 0, level: 2, cells: [0] },
        lantern: { id: 0, level: 1, cells: [0] },
        omnicell: 0,
    }),
    serialize: (b: LegacyBuild): string =>
        sqidsV8.encode([
            8,
            b.flags,
            b.weapon.id,
            b.weapon.id ? surged(b.weapon.level) : 0,
            b.weapon.cells[0],
            b.weapon.cells[1],
            ...b.weapon.parts,
            b.weapon.bond,
            ...(["head", "torso", "arms", "legs"] as const).flatMap((t) => [
                b[t].id,
                surged(b[t].level),
                b[t].cells[0],
            ]),
            b.lantern.id,
            b.lantern.cells[0],
            b.omnicell,
        ]),
    deserialize: (id: string): LegacyBuild | null => {
        const n = reforgedUpgrade(reforgedDecode(id));
        if (!n) {
            return null;
        }

        const armour = (i: number) => ({ id: n[i], level: fromSurged(n[i + 1]), cells: [n[i + 2]] });
        return {
            flags: n[1],
            weapon: { id: n[2], level: fromSurged(n[3]), cells: [n[4], n[5]], parts: [n[6], n[7], n[8]], bond: n[9] },
            head: armour(10),
            torso: armour(13),
            arms: armour(16),
            legs: armour(19),
            lantern: { id: n[22], level: 1, cells: [n[23]] },
            omnicell: n[24],
        };
    },
};

export const unforgedCodec = {
    empty: (): LegacyBuild => ({
        flags: 0,
        weapon: { id: 0, level: 0, cells: [0, 0], parts: [0, 0, 0, 0, 0], bond: 0 },
        head: { id: 0, level: 0, cells: [0] },
        torso: { id: 0, level: 0, cells: [0] },
        arms: { id: 0, level: 0, cells: [0] },
        legs: { id: 0, level: 0, cells: [0] },
        lantern: { id: 0, level: 0, cells: [0] },
        omnicell: 0,
    }),
    // field order of Unforged's BuildModel v3, parts[4] is weapon_part6 (part 5 became the bond weapon)
    serialize: (b: LegacyBuild): string =>
        hashids.encode([
            3,
            b.weapon.id,
            b.weapon.level,
            b.weapon.cells[0],
            b.weapon.cells[1],
            ...b.weapon.parts.slice(0, 4),
            b.weapon.bond,
            b.weapon.parts[4],
            ...(["head", "torso", "arms", "legs"] as const).flatMap((t) => [b[t].id, b[t].level, b[t].cells[0]]),
            b.lantern.id,
            b.lantern.cells[0],
        ]),
    deserialize: (id: string): LegacyBuild | null => {
        let n = hashidsDecode(id);
        if (n[0] === 2 && n.length === 31) {
            n = v2ToV3(n);
        }

        if (n[0] !== 3 || n.length !== 25) {
            return null;
        }

        const armour = (i: number) => ({ id: n[i], level: n[i + 1], cells: [n[i + 2]] });
        return {
            flags: 0,
            weapon: { id: n[1], level: n[2], cells: [n[3], n[4]], parts: [n[5], n[6], n[7], n[8], n[10]], bond: n[9] },
            head: armour(11),
            torso: armour(14),
            arms: armour(17),
            legs: armour(20),
            lantern: { id: n[23], level: 0, cells: [n[24]] },
            omnicell: 0,
        };
    },
};
