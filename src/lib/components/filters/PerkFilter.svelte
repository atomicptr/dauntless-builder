<script lang="ts">
import { armoursById, perksById } from "$lib/data";
import { perkIcon } from "$lib/data/static-data";
import type { Armour, Perk } from "$lib/data/types";
import { t } from "$lib/i18n.svelte";
import { translatableString } from "$lib/utils/translatable-string";
import type { FilterData } from "../PickerModal.svelte";

interface Props {
    filterData: FilterData;
    updateFilter?: (filterData: FilterData) => void;
    perks?: Perk[];
    iconBase?: string;
}

const { filterData, updateFilter, perks: options, iconBase }: Props = $props();

const perks = $derived(
    (
        options ??
        Object.values<Perk>(perksById).filter((perk) =>
            Object.values<Armour>(armoursById)
                .filter((armour) => armour.type === filterData.type)
                .some((armour) => armour.stats.some((stats) => perk.id in stats.perks)),
        )
    ).toSorted((a, b) => translatableString(a.name).localeCompare(translatableString(b.name))),
);

const selected = $derived((filterData.perks as number[] | undefined) ?? []);

let dropdown: HTMLDetailsElement | null = $state(null);

const toggle = (id: number) =>
    updateFilter?.({ perks: selected.includes(id) ? selected.filter((p) => p !== id) : [...selected, id] });

const onWindowClick = (ev: MouseEvent) => {
    if (dropdown?.open && !dropdown.contains(ev.target as Node)) {
        dropdown.removeAttribute("open");
    }
};

const onKey = (ev: KeyboardEvent) => {
    if (ev.key === "Escape" && dropdown?.open) {
        ev.stopPropagation();
        dropdown.removeAttribute("open");
        dropdown.querySelector("summary")?.focus();
    }
};
</script>

<svelte:window onclick={onWindowClick} />

{#snippet perkLabel(perk: Perk)}
    <img class="w-4 h-4 light:invert" src={perkIcon(perk, iconBase)} alt="" />
    {translatableString(perk.name)}
{/snippet}

<details class="dropdown w-full" bind:this={dropdown}>
    <summary class="select select-bordered w-full h-auto min-h-12 py-2 items-center flex-wrap gap-2 cursor-pointer list-none" onkeydown={onKey}>
        {#if selected.length === 0}
            <span class="text-base-content/60">{$t("page-build-select-perk")}</span>
        {:else}
            {#each perks.filter((p) => selected.includes(p.id)) as perk}
                <span class="badge badge-primary badge-outline gap-1 py-3">
                    {@render perkLabel(perk)}
                </span>
            {/each}
        {/if}
    </summary>

    <ul class="dropdown-content menu z-40 mt-1 w-full max-h-72 overflow-y-auto flex-nowrap p-1 rounded-box border border-base-300 bg-base-100 shadow-lg">
        {#each perks as perk}
            <li>
                <label class="flex items-center gap-3">
                    <input type="checkbox" class="checkbox checkbox-sm checkbox-primary" checked={selected.includes(perk.id)} onchange={() => toggle(perk.id)} onkeydown={onKey} />
                    {@render perkLabel(perk)}
                </label>
            </li>
        {/each}
    </ul>
</details>
