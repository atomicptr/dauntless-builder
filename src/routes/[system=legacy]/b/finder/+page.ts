import { redirect } from "@sveltejs/kit";
import { finderDefaultData, finderPageDataSerialize } from "$lib/finder/initial";
import { legacySystemEntries } from "$lib/legacy";
import type { EntryGenerator, PageLoad } from "./$types";

export const entries: EntryGenerator = legacySystemEntries;

export const load: PageLoad = async ({ parent }) => {
    const { system } = await parent();
    redirect(302, `${system.base}/b/finder/${finderPageDataSerialize(finderDefaultData())}`);
};
