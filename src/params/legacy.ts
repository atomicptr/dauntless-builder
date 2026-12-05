import type { ParamMatcher } from "@sveltejs/kit";
import { legacySystemIds } from "$lib/legacy";
import type { LegacySystemId } from "$lib/legacy/types";

export const match = ((param: string): param is LegacySystemId =>
    (legacySystemIds as string[]).includes(param)) satisfies ParamMatcher;
