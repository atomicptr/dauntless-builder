import { validateLegacy } from "$lib/legacy/rules";
import { redirect } from "@sveltejs/kit";
import type { PageLoad } from "./$types";

export const prerender = false;

export const load: PageLoad = async ({ parent, params }) => {
    const { system } = await parent();
    const build = system.deserialize(params.buildId);

    if (!build) {
        console.error("Could not deserialize build: ", params.buildId);
        redirect(302, `${system.base}/b/${system.serialize(system.empty())}`);
    }

    return { build: validateLegacy(system, build) };
};
