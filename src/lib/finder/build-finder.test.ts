import { expect, test } from "vitest";
import { findBuildsImplementation } from "./build-finder";
import { armourStatsForLevel, getCellPerks, mergePerksArray } from "$lib/data/levels";
import { armourFinderData, perksById, armoursById } from "$lib/data";

test("basicBuildFinder1", () => {
    const maxBuilds = 50;
    const requiredPerks = [5, 8, 17, 24, 30, 36];
    expect(findBuildsImplementation(requiredPerks, maxBuilds, armourFinderData, perksById).length).toStrictEqual(47);
});

test("basicBuildFinder2", () => {
    const maxBuilds = 50;
    const requiredPerks = [1, 16, 32];
    expect(findBuildsImplementation(requiredPerks, maxBuilds, armourFinderData, perksById).length).toStrictEqual(27);
});

test("basicBuildFinder3", () => {
    const maxBuilds = 50;
    const requiredPerks = [16, 32, 48, 63];
    expect(findBuildsImplementation(requiredPerks, maxBuilds, armourFinderData, perksById).length).toStrictEqual(11);
});

test("limitTestSmall", () => {
    const maxBuilds = 20;
    const requiredPerks = [5, 8, 17, 24, 30, 36];
    expect(findBuildsImplementation(requiredPerks, maxBuilds, armourFinderData, perksById).length).toStrictEqual(
        maxBuilds,
    );
});

test("limitTestLarge", () => {
    const maxBuilds = 50;
    const requiredPerks = [15];
    expect(findBuildsImplementation(requiredPerks, maxBuilds, armourFinderData, perksById).length).toStrictEqual(
        maxBuilds,
    );
});

test("validBuildTest", () => {
    const maxBuilds = 50;
    const requiredPerks = [22, 41, 73];
    const builds = findBuildsImplementation(requiredPerks, maxBuilds, armourFinderData, perksById);
    for (const build of builds) {
        const perkSet = mergePerksArray([
            armoursById[build.head.id] ? (armourStatsForLevel(armoursById[build.head.id], build.head.level) ?? {}) : {},
            getCellPerks(build.head.cells),
            armoursById[build.torso.id]
                ? (armourStatsForLevel(armoursById[build.torso.id], build.torso.level) ?? {})
                : {},
            getCellPerks(build.torso.cells),
            armoursById[build.arms.id] ? (armourStatsForLevel(armoursById[build.arms.id], build.arms.level) ?? {}) : {},
            getCellPerks(build.arms.cells),
            armoursById[build.legs.id] ? (armourStatsForLevel(armoursById[build.legs.id], build.legs.level) ?? {}) : {},
            getCellPerks(build.legs.cells),
        ]);
        for (const perk of requiredPerks) {
            const amount = perkSet[perk];
            expect(amount).toBeGreaterThanOrEqual(perksById[perk].threshold);
        }
    }
});
