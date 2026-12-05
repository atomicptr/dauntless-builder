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
    findBuilds={(perks, whitelist) => findLegacyBuilds(system, perks, whitelist)}
    findAvailablePerks={(selected, requested, whitelist) => findLegacyAvailablePerks(system, selected, requested, whitelist)}
>
    {#snippet result(build)}
        <LegacyMiniBuild {system} {build} />
    {/snippet}
</Finder>
