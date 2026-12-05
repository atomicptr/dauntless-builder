<script lang="ts">
import { finderDefaultData, finderPageDataSerialize } from "$lib/finder/initial";
import { t } from "$lib/i18n.svelte";
import BuildFinderIcon from "./icons/BuildFinderIcon.svelte";

interface Props {
    perks: number[];
    base: string;
}

const { perks, base }: Props = $props();
</script>

{#if perks.length > 0}
    <a class="btn btn-block rounded-box border-0 bg-primary/10 text-primary hover:bg-primary/20" href={`${base}/b/finder/${finderPageDataSerialize({ ...finderDefaultData(), perks })}`}>
        <BuildFinderIcon />
        {$t("page-build-copy-perks")}
    </a>
{/if}
