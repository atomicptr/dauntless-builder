import { loadLegacySystem } from "$lib/legacy";
import type { LayoutLoad } from "./$types";

export const load: LayoutLoad = async ({ params }) => ({ system: await loadLegacySystem(params.system) });
