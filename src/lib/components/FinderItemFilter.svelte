<script lang="ts">
import { armourTypeValues } from "$lib/data/types";
import { translatableString } from "$lib/utils/translatable-string";
import LazyImage from "./LazyImage.svelte";
import Search from "./Search.svelte";
import { onMount } from "svelte";
import CloseIcon from "./icons/CloseIcon.svelte";
import CheckCircle from "./icons/CheckCircle.svelte";
import { filterItemCompare, type FilterableItem } from "$lib/build/filters";
import { whitelistKey, type WhitelistedItems } from "$lib/finder/initial";
import { searchInTranslatableStrings } from "$lib/utils/search";
import { t } from "$lib/i18n.svelte";

interface Props {
    whitelist: WhitelistedItems;
    armours: FilterableItem[];
    weapons?: FilterableItem[];
    onChange: (items: WhitelistedItems) => void;
}

const { whitelist, armours, weapons, onChange }: Props = $props();

const columns = $derived([
    ...(weapons ? [{ key: "weapons" as const, label: $t("term-weapon"), items: weapons }] : []),
    ...armourTypeValues.map((type) => ({
        key: whitelistKey[type],
        label: $t(`term-${type}`),
        items: armours.filter((armour) => armour.type === type),
    })),
]);

const filtersCount = $derived(Object.values(whitelist).reduce((acc, ids) => acc + ids.length, 0));

let filtersSearch = $state("");
let filtersOpen = $state(false);

const update = (key: keyof WhitelistedItems, ids: number[]) => onChange({ ...whitelist, [key]: ids });

const toggle = (key: keyof WhitelistedItems, id: number) =>
    update(key, whitelist[key].includes(id) ? whitelist[key].filter((item) => item !== id) : [...whitelist[key], id]);

onMount(() => {
    if (filtersCount > 0) {
        filtersOpen = true;
    }
});
</script>

<div class="flex flex-row justify-end mb-4">
    <button class="btn max-w-96" onclick={() => filtersOpen = !filtersOpen}>
        {$t("page-finder-item-filters")}
        {#if filtersCount > 0}
            {$t("page-finder-item-filters-active", {count: filtersCount.toString()})}
        {/if}
    </button>
</div>

{#if filtersOpen}
    <div class="text-2xl mb-4">
        {$t("page-finder-filter")}
    </div>

    <div class="flex flex-col gap-2 mb-4">
        <Search bind:value={filtersSearch} />
    </div>

    <div class="flex flex-col lg:flex-row gap-2">
        {#each columns as column}
            <div class="flex flex-col gap-2 grow">
                <div class="flex flex-row gap-2 items-center">
                    <div class="text-xl">{column.label}</div>
                    <button class="btn btn-ghost" title={$t("page-finder-select-all")} onclick={() => update(column.key, column.items.map((item) => item.id))}>
                        <CheckCircle />
                    </button>
                    <button class="btn btn-ghost" title={$t("page-finder-unselect-all")} class:hidden={whitelist[column.key].length === 0} onclick={() => update(column.key, [])}>
                        <CloseIcon />
                    </button>
                </div>

                {#each column.items.toSorted(filterItemCompare) as item}
                    <div class="form-control" class:hidden={!searchInTranslatableStrings(filtersSearch, [item.name])}>
                        <label class="label cursor-pointer h-12">
                            <input type="checkbox" checked={whitelist[column.key].includes(item.id)} class="checkbox" onchange={() => toggle(column.key, item.id)} />
                            <div class="flex flex-row gap-2 grow ml-4 items-center">
                                <LazyImage class="w-6 h-6" src={item.icon ?? `/icons/${item.type}.png`} />
                                <div class="label-text">{translatableString(item.name)}</div>
                            </div>
                        </label>
                    </div>
                {/each}
            </div>
        {/each}
    </div>
{/if}
