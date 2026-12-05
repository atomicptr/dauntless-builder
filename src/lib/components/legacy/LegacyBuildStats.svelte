<script lang="ts">
import LazyImage from "$lib/components/LazyImage.svelte";
import { armourTypeValues, type Element } from "$lib/data/types";
import { t } from "$lib/i18n.svelte";
import { elementalAffinities } from "$lib/legacy/rules";
import type { LegacyBuild, LegacyData } from "$lib/legacy/types";

interface Props {
    data: LegacyData;
    build: LegacyBuild;
}

const { data, build }: Props = $props();

const weapon = $derived(data.weapons[build.weapon.id]);
const armours = $derived(armourTypeValues.map((type) => data.armours[build[type].id]));
const resistance = $derived(
    armourTypeValues.reduce((sum, type) => sum + (data.armours[build[type].id]?.resistance[build[type].level] ?? 0), 0),
);

const affinities = $derived(
    (Object.entries(elementalAffinities(armours)) as [Element, number][])
        .filter(([, value]) => value !== 0)
        .toSorted(([a, aValue], [b, bValue]) => bValue - aValue || $t(`element-${a}`).localeCompare($t(`element-${b}`))),
);
</script>

{#if weapon || armours.some((a) => a)}
    <div class="stats stats-vertical sm:stats-horizontal bg-base-200/50 shadow !overflow-hidden">
        {#if weapon}
            <div class="stat">
                <div class="stat-value">{Math.ceil(weapon.power[build.weapon.level] ?? 0)}</div>
                <div class="stat-desc">{$t("term-power")}</div>
            </div>
        {/if}

        {#if armours.some((a) => a)}
            <div class="stat">
                <div class="stat-value">{Math.ceil(resistance)}</div>
                <div class="stat-desc">{$t("term-resistance")}</div>
            </div>
        {/if}
    </div>
{/if}

{#if affinities.length > 0}
    <div class="card bg-base-200/50 shadow">
        <div class="card-body p-5 gap-2">
            <div class="card-title text-lg">{$t("term-elemental-res")}</div>

            {#each affinities as [element, value]}
                <div class="flex flex-row gap-2 items-center element-text-{element}">
                    <LazyImage class="w-4 h-4" src={`/icons/${element}.png`} alt={$t(`element-${element}`)} />
                    <div class="grow">{$t(`element-${element}`)}</div>
                    <div class="font-bold">{value > 0 ? `+${value}` : `−${-value}`}</div>
                </div>
            {/each}
        </div>
    </div>
{/if}
