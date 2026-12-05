import { version } from "$app/environment";
import { armoursById, perksById } from "$lib/data";
import { finderPageDataDeserialize } from "$lib/finder/initial";
import { createETag } from "$lib/json";
import type { PageLoad } from "./$types";

export const load: PageLoad = async ({ params, setHeaders }) => {
    setHeaders({
        ETag: createETag(params.options + version),
        "Cache-Control": "max-age=3600, must-revalidate",
    });

    const finderPageData = finderPageDataDeserialize(params.options);

    // filter out invalid items
    finderPageData.perks = finderPageData.perks.filter((perkId) => perkId in perksById);
    finderPageData.items.heads = finderPageData.items.heads.filter((armourId) => armourId in armoursById);
    finderPageData.items.torsos = finderPageData.items.torsos.filter((armourId) => armourId in armoursById);
    finderPageData.items.arms = finderPageData.items.arms.filter((armourId) => armourId in armoursById);
    finderPageData.items.legs = finderPageData.items.legs.filter((armourId) => armourId in armoursById);

    return { finderPageData };
};
