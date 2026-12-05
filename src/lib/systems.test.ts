import { expect, test } from "vitest";
import { switchTarget, systemById, systemForPath } from "./systems";

test("the first path segment picks the game system", () => {
    expect(systemForPath("/b/abc")?.id).toBe("awakened");
    expect(systemForPath("/reforged/b/abc")?.id).toBe("reforged");
    expect(systemForPath("/reforged")?.id).toBe("reforged");
    expect(systemForPath("/unforged/b/finder/xyz")?.id).toBe("unforged");
});

test("shared pages belong to no system", () => {
    expect(systemForPath("/")).toBeNull();
    expect(systemForPath("/settings")).toBeNull();
    expect(systemForPath("/reforgedx/b")).toBeNull();
    expect(systemForPath("/bx")).toBeNull();
});

test("stored ids are validated", () => {
    expect(systemById("unforged").id).toBe("unforged");
    expect(systemById("nonsense").id).toBe("awakened");
    expect(systemById(null).id).toBe("awakened");
});

test("switching keeps the section and stays on shared pages", () => {
    const rf = systemById("reforged");
    const aw = systemById("awakened");
    expect(switchTarget("/", rf)).toBeNull();
    expect(switchTarget("/settings", rf)).toBeNull();
    expect(switchTarget("/reforged/b/abc", rf)).toBeNull();
    expect(switchTarget("/b/finder/xyz", rf)).toBe("/reforged/b/finder");
    expect(switchTarget("/unforged/b/finder/3", aw)).toBe("/b/finder");
    expect(switchTarget("/b/someBuildId", rf)).toBe("/reforged/b/new");
    expect(switchTarget("/reforged", aw)).toBe("/b/new");
});
