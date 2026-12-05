<script lang="ts">
import LazyImage from "./LazyImage.svelte";

interface CellPickerProps {
    name: string | null;
    icon: string;
    onClick?: () => void;
    rarity?: number;
}

const { name, icon, onClick, rarity }: CellPickerProps = $props();
</script>

<button class="card-btn sm:w-24 grow flex flex-col" onclick={onClick} disabled={onClick === undefined}>
    {#if rarity}
        <div class="rounded-full p-1 cell-rarity-{rarity}">
            <LazyImage class="w-8 h-8" src={icon} alt={name ?? "None"} />
        </div>
    {:else}
        <LazyImage class="w-8 h-8 light:invert" src={icon} alt={name ?? "None"} />
    {/if}
    {#if name}
        <div>{name}</div>
    {/if}
</button>
