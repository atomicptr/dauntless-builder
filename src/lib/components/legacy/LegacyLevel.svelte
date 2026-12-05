<script lang="ts">
import StarIcon from "$lib/components/icons/StarIcon.svelte";
import { t } from "$lib/i18n.svelte";
import type { LegacySystem } from "$lib/legacy/types";

interface Props {
    system: LegacySystem;
    level: number;
}

const { system, level }: Props = $props();

const label = $derived(system.levelLabel(level, $t));
</script>

{#if system.id === "reforged" && label}
    <span class="inline-block align-middle text-warning" role="img" title={label} aria-label={label}>
        <StarIcon />
    </span>
{:else}
    {label}
{/if}
