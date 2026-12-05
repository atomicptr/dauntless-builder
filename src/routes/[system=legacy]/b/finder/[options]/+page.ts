import { version } from "$app/environment";
import { finderPageDataDeserialize, finderPageDataSanitize } from "$lib/finder/initial";
import { createETag } from "$lib/json";
import type { PageLoad } from "./$types";

export const load: PageLoad = async ({ parent, params, setHeaders }) => {
    const { system } = await parent();

    setHeaders({
        ETag: createETag(params.options + version),
        "Cache-Control": "max-age=3600, must-revalidate",
    });

    const { perks, armours, weapons } = system.data;
    return {
        finderPageData: finderPageDataSanitize(finderPageDataDeserialize(params.options), perks, armours, weapons),
    };
};
