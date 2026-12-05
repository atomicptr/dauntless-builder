import { version } from "$app/environment";
import { validateLegacy } from "$lib/legacy/rules";
import { createETag } from "$lib/json";
import { redirect } from "@sveltejs/kit";
import type { PageLoad } from "./$types";

export const load: PageLoad = async ({ parent, params, setHeaders }) => {
    const { system } = await parent();
    const build = system.deserialize(params.buildId);

    if (!build) {
        console.error("Could not deserialize build: ", params.buildId);
        redirect(302, `${system.base}/b/${system.serialize(system.empty())}`);
    }

    setHeaders({
        ETag: createETag(params.buildId + version),
        "Cache-Control": "max-age=3600, must-revalidate",
    });

    return { build: validateLegacy(system, build) };
};
