<script lang="ts">
import {
    applyAll,
    elementClass,
    filterItemCompare,
    filterName,
    type FilterFunc,
    type FilterItem,
    type GenericItem,
} from "$lib/build/filters";
import { itemIconSize } from "$lib/constants";
import { translatableString } from "$lib/utils/translatable-string";
import { onMount, type Snippet } from "svelte";
import LazyImage from "./LazyImage.svelte";
import Search from "./Search.svelte";
import { t } from "$lib/i18n.svelte";

export interface FilterData {
    [item: string]: string | number | string[] | number[] | null;
}

export interface ListItemData {
    level?: number;
}

interface PickerModalProps {
    items: FilterItem[];
    filters?: (FilterFunc | null)[];
    filterData?: FilterData;
    onSelected?: (id: number, itemData: ListItemData) => void;
    onClose?: () => void;
    onFilterDataUpdated?: (filterData: FilterData) => void;
    initialLevel?: number;
    minLevel?: number;
    maxLevel?: number;
    levelLabel?: (level: number) => string;
    listItem?: Snippet<[FilterItem, ListItemData, (() => void) | undefined]>;
    itemFilters?: Snippet<[FilterData, ((filterData: FilterData) => void) | undefined]>;
}

let search = $state("");
let currentLevel = $state(1);

const {
    items,
    filters,
    filterData,
    onSelected,
    onClose,
    onFilterDataUpdated,
    initialLevel,
    minLevel = 1,
    maxLevel,
    levelLabel = (level: number) => level.toString(),
    listItem,
    itemFilters,
}: PickerModalProps = $props();

const filteredItems = $derived(
    applyAll(items, [...(filters?.filter((fn) => fn !== null) ?? []), filterName(search)]).toSorted(filterItemCompare),
);

const batchSize = 40;
// back to one batch whenever the filtered list changes
let shown = $derived.by(() => {
    void filteredItems;
    return batchSize;
});
let sentinel: HTMLElement | null = $state(null);

$effect(() => {
    if (!sentinel || shown >= filteredItems.length) {
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                shown += batchSize;
            }
        },
        { root: sentinel.closest(".modal-box"), rootMargin: "600px" },
    );
    observer.observe(sentinel);

    return () => observer.disconnect();
});

onMount(() => {
    if (maxLevel !== undefined) {
        currentLevel = initialLevel ?? maxLevel;
    }
});
</script>

{#snippet listItemGeneric(item: FilterItem, _itemData: ListItemData, onclick?: () => void)}
    <button class={"card-btn grow " + elementClass(item)} {onclick}>
        <LazyImage class={`${itemIconSize} ml-2`} src={(item as GenericItem).icon ?? '/icons/placeholder.svg'} alt={translatableString(item.name)} />
        <div class="grow">
            {translatableString(item.name)}
        </div>
    </button>
{/snippet}

<dialog class="modal bg-base-300/80" open>
    <div class="modal-box w-5xl max-w-5xl py-0">
        <div class="sticky top-0 left-0 right-0 z-30 pt-4 pb-4 bg-base-100 bg-opacity-90 backdrop-blur">
            <div class="flex flex-col gap-2">
                <div class="flex flex-row gap-2 items-center">
                    <div class="grow min-w-0">
                        <Search bind:value={search} />
                    </div>

                    <button class="btn btn-circle btn-ghost" aria-label={$t("term-close")} onclick={onClose ? () => onClose() : undefined}>✕</button>
                </div>

                {#if itemFilters}
                    {@render itemFilters(filterData ?? {},onFilterDataUpdated)}
                {/if}
            </div>
        </div>

        <div class="flex flex-col gap-2 mt-4">
            {#each filteredItems.slice(0, shown) as item}
                {@render (listItem ?? listItemGeneric)(item, {
                    level: currentLevel,
                }, onSelected ? () => onSelected(item.id, { level: currentLevel }) : undefined)}
            {/each}

            {#if shown < filteredItems.length}
                <div class="h-px" bind:this={sentinel}></div>
            {/if}
        </div>

        <div class="sticky bottom-0 left-0 right-0 z-30 py-2 mt-4 bg-base-100 bg-opacity-90 backdrop-blur flex flex-col sm:flex-row gap-2">
            {#if maxLevel === minLevel + 1}
                <label class="flex flex-row gap-2 items-center py-2 sm:py-0 cursor-pointer">
                    <input
                        type="checkbox"
                        class="checkbox checkbox-primary"
                        checked={currentLevel === maxLevel}
                        onchange={(e) => (currentLevel = e.currentTarget.checked ? maxLevel : minLevel)}
                    />
                    {levelLabel(maxLevel) || maxLevel}
                </label>
            {:else if maxLevel !== undefined}
                <div class="flex flex-row gap-2 items-center py-2 sm:py-0 w-full sm:w-[30%]">
                    <div>
                        {$t("term-level")}
                    </div>
                    <input type="range" min={minLevel} max={maxLevel} class="range range-primary" step="1" bind:value={currentLevel} />
                    <div class="whitespace-nowrap">
                        {levelLabel(currentLevel) || currentLevel}
                    </div>
                </div>
            {/if}

            <div class="grow"></div>

            <div class="flex flex-row gap-2">
                <button class="btn grow" onclick={onSelected ? () => onSelected(0, { level: currentLevel }) : undefined}>
                    {$t("term-unselect")}
                </button>

                <button class="btn grow" onclick={onClose}>
                    {$t("term-cancel")}
                </button>
            </div>
        </div>
    </div>

    <form method="dialog" class="modal-backdrop">
        <button class="cursor-default" onclick={onClose}>close</button>
    </form>
</dialog>
