<script lang="ts" generics="T">
import { afterNavigate, goto } from "$app/navigation";
import FinderItemFilter from "$lib/components/FinderItemFilter.svelte";
import ExclamationTriangle from "$lib/components/icons/ExclamationTriangle.svelte";
import PageTitle from "$lib/components/PageTitle.svelte";
import PerkSelect from "$lib/components/PerkSelect.svelte";
import type { FilterableItem } from "$lib/build/filters";
import type { Perk } from "$lib/data/types";
import { finderPageDataSerialize, type FinderInitialData, type WhitelistedItems } from "$lib/finder/initial";
import { t } from "$lib/i18n.svelte";
import { translatableString } from "$lib/utils/translatable-string";
import type { Snippet } from "svelte";

interface Props {
    finderPageData: FinderInitialData;
    base: string;
    perks: { [id: string]: Perk };
    armours: FilterableItem[];
    weapons?: FilterableItem[];
    findBuilds: (perks: number[], whitelist: WhitelistedItems) => T[];
    findAvailablePerks: (selected: number[], requested: number[], whitelist: WhitelistedItems) => number[];
    result: Snippet<[T]>;
}

const { finderPageData, base, perks, armours, weapons, findBuilds, findAvailablePerks, result }: Props = $props();

const selectedPerks = $derived(finderPageData.perks);
const whitelist = $derived(finderPageData.items);
let disabledPerks = $state([] as number[]);

const metaDescription = $derived(
    selectedPerks
        .filter((perk) => perk in perks)
        .map((perk) => translatableString(perks[perk].name))
        .sort((a, b) => a.localeCompare(b))
        .join(", "),
);

const updateFinderState = (perks: number[], items: WhitelistedItems) => {
    goto(`${base}/b/finder/${finderPageDataSerialize({ perks, items })}`, { noScroll: true });
};

const builds = $derived(findBuilds(selectedPerks, whitelist));

const calculateDisabledPerks = () => {
    const unselected = Object.values(perks)
        .map((perk) => perk.id)
        .filter((perkId) => !selectedPerks.includes(perkId));
    const availablePerks = findAvailablePerks(selectedPerks, unselected, whitelist);
    return unselected.filter((perkId) => !availablePerks.includes(perkId));
};

const onPerkSelected = (perkId: number): void => {
    updateFinderState(
        selectedPerks.includes(perkId) ? selectedPerks.filter((perk) => perk !== perkId) : [...selectedPerks, perkId],
        whitelist,
    );
};

afterNavigate(() => {
    disabledPerks = calculateDisabledPerks();
});
</script>

<PageTitle title={$t("menu-build-finder")} description={metaDescription || undefined} hidden />

<div class="flex flex-col gap-2 mb-8 w-full">
    <FinderItemFilter {whitelist} {armours} {weapons} onChange={(items) => updateFinderState(selectedPerks, items)} />

    <PerkSelect
        perks={selectedPerks}
        allPerks={perks}
        iconBase={base}
        {disabledPerks}
        onSelect={onPerkSelected}
        onClear={() => updateFinderState([], whitelist)}
    />

    {#if builds.length > 0 && selectedPerks.length > 0}
        <h2 class="text-2xl mt-8">Builds ({builds.length})</h2>

        {#each builds as build}
            {@render result(build)}
        {/each}
    {/if}

    {#if selectedPerks.length === 0}
        <div class="alert alert-warning mt-4">
            <ExclamationTriangle />
            {$t("page-finder-no-perks-selected")}
        </div>
    {/if}

    {#if selectedPerks.length > 0 && builds.length === 0}
        <div class="alert alert-warning mt-4">
            <ExclamationTriangle />
            {$t("page-finder-no-builds-found")}
        </div>
    {/if}
</div>
