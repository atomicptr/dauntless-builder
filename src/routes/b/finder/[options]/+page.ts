import { version } from "$app/environment";
import { armoursById, perksById } from "$lib/data";
import { finderPageDataDeserialize, finderPageDataSanitize } from "$lib/finder/initial";
import { createETag } from "$lib/json";
import type { PageLoad } from "./$types";

export const load: PageLoad = async ({ params, setHeaders }) => {
    setHeaders({
        ETag: createETag(params.options + version),
        "Cache-Control": "max-age=3600, must-revalidate",
    });

    return {
        finderPageData: finderPageDataSanitize(finderPageDataDeserialize(params.options), perksById, armoursById, {}),
    };
};
