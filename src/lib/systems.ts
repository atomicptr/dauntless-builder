import { lastPatch } from "./constants";

export const systems = [
    { id: "awakened", name: "Awakened", base: "", patch: lastPatch },
    { id: "reforged", name: "Reforged", base: "/reforged", patch: "1.14.6" },
    { id: "unforged", name: "Unforged", base: "/unforged", patch: "1.4.0" },
] as const;

export type GameSystem = (typeof systems)[number];

const underBase = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

export const systemForPath = (pathname: string): GameSystem | null =>
    systems.find((s) => underBase(pathname, s.base === "" ? "/b" : s.base)) ?? null;

export const systemById = (id: unknown): GameSystem => systems.find((s) => s.id === id) ?? systems[0];

export const switchTarget = (pathname: string, target: GameSystem): string | null => {
    const current = systemForPath(pathname);
    if (!current || current.id === target.id) {
        return null;
    }

    const section = pathname.slice(`${current.base}/b/`.length).split("/")[0];
    return `${target.base}/b/${section === "finder" ? section : "new"}`;
};
