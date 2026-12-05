<script lang="ts">
import Finder from "$lib/components/Finder.svelte";
import LegacyMiniBuild from "$lib/components/legacy/LegacyMiniBuild.svelte";
import { findLegacyAvailablePerks, findLegacyBuilds } from "$lib/legacy/finder";

const { data } = $props();
const system = $derived(data.system);
</script>

<Finder
    finderPageData={data.finderPageData}
    base={system.base}
    perks={system.data.perks}
    armours={Object.values(system.data.armours)}
    weapons={Object.values(system.data.weapons)}
    steps={[3, 6]}
    findBuilds={(perks, whitelist, levels) => findLegacyBuilds(system, perks, whitelist, 50, levels)}
    findAvailablePerks={(selected, requested, whitelist, levels) =>
        findLegacyAvailablePerks(system, selected, requested, whitelist, levels)}
>
    {#snippet result(build)}
        <LegacyMiniBuild {system} {build} />
    {/snippet}
</Finder>
