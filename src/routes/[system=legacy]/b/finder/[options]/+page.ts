import { finderPageDataDeserialize, finderPageDataSanitize } from "$lib/finder/initial";
import type { PageLoad } from "./$types";

export const prerender = false;

export const load: PageLoad = async ({ parent, params }) => {
    const { system } = await parent();
    const { perks, armours, weapons } = system.data;
    return {
        finderPageData: finderPageDataSanitize(finderPageDataDeserialize(params.options), perks, armours, weapons),
    };
};
