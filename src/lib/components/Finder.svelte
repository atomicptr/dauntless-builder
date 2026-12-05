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
    findBuilds: (perks: number[], whitelist: WhitelistedItems, levels: Record<number, number>) => T[];
    findAvailablePerks: (
        selected: number[],
        requested: number[],
        whitelist: WhitelistedItems,
        levels: Record<number, number>,
    ) => number[];
    // perk levels a selected perk steps down through, e.g. [3, 6]; without it perks always need their full threshold
    steps?: number[];
    result: Snippet<[T]>;
}

const { finderPageData, base, perks, armours, weapons, findBuilds, findAvailablePerks, steps, result }: Props =
    $props();

const selectedPerks = $derived(finderPageData.perks);
const whitelist = $derived(finderPageData.items);
// only levels that are steps of this finder, the URL may contain anything
const levels = $derived(
    steps ? Object.fromEntries(Object.entries(finderPageData.levels).filter(([, level]) => steps.includes(level))) : {},
);
let disabledPerks = $state([] as number[]);

const perkLevel = (perkId: number) => levels[perkId] ?? perks[perkId].threshold;
const withLevel = (perkId: number, level: number) => ({
    ...Object.fromEntries(Object.entries(levels).filter(([id]) => Number(id) !== perkId)),
    ...(level < perks[perkId].threshold ? { [perkId]: level } : {}),
});
// highest step with a build; the lowest step needs no check since disabled perks cannot be clicked
const firstLevel = (perkId: number) =>
    steps?.findLast(
        (step, i) => i === 0 || findAvailablePerks(selectedPerks, [perkId], whitelist, withLevel(perkId, step)).length > 0,
    ) ?? Infinity;

const metaDescription = $derived(
    selectedPerks
        .filter((perk) => perk in perks)
        .map((perk) => translatableString(perks[perk].name))
        .sort((a, b) => a.localeCompare(b))
        .join(", "),
);

const updateFinderState = (perks: number[], items: WhitelistedItems, levels: Record<number, number>) => {
    goto(`${base}/b/finder/${finderPageDataSerialize({ perks, items, levels })}`, { noScroll: true });
};

const builds = $derived(findBuilds(selectedPerks, whitelist, levels));

const calculateDisabledPerks = () => {
    const unselected = Object.values(perks)
        .map((perk) => perk.id)
        .filter((perkId) => !selectedPerks.includes(perkId));
    const requestLevels = steps ? { ...levels, ...Object.fromEntries(unselected.map((id) => [id, steps[0]])) } : levels;
    const availablePerks = findAvailablePerks(selectedPerks, unselected, whitelist, requestLevels);
    return unselected.filter((perkId) => !availablePerks.includes(perkId));
};

// unselected -> highest reachable step -> lower steps -> unselected
const onPerkSelected = (perkId: number): void => {
    if (!selectedPerks.includes(perkId)) {
        updateFinderState([...selectedPerks, perkId], whitelist, withLevel(perkId, firstLevel(perkId)));
        return;
    }

    const lower = steps?.findLast((step) => step < perkLevel(perkId));
    if (lower === undefined) {
        updateFinderState(selectedPerks.filter((perk) => perk !== perkId), whitelist, withLevel(perkId, Infinity));
    } else {
        updateFinderState(selectedPerks, whitelist, withLevel(perkId, lower));
    }
};

afterNavigate(() => {
    disabledPerks = calculateDisabledPerks();
});
</script>

<PageTitle title={$t("menu-build-finder")} description={metaDescription || undefined} hidden />

<div class="flex flex-col gap-2 mb-8 w-full">
    <FinderItemFilter {whitelist} {armours} {weapons} onChange={(items) => updateFinderState(selectedPerks, items, levels)} />

    <PerkSelect
        perks={selectedPerks}
        allPerks={perks}
        iconBase={base}
        {disabledPerks}
        {steps}
        {levels}
        onSelect={onPerkSelected}
        onClear={() => updateFinderState([], whitelist, {})}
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
