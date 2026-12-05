import { error } from "@sveltejs/kit";
import type { PageLoad } from "./$types";
import { metaBuilds } from "$lib/data";

export const load: PageLoad = async ({ params }) => {
    const build = metaBuilds.find((b) => b.id.toString() === params.buildId);

    if (!build) {
        error(404);
    }

    return { build };
};
