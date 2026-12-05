<script lang="ts">
import Finder from "$lib/components/Finder.svelte";
import MiniBuild from "$lib/components/MiniBuild.svelte";
import { armoursById, perksById } from "$lib/data";
import { findAvailablePerks, findBuilds } from "$lib/finder/finder.svelte";

const { data } = $props();
</script>

<Finder
    finderPageData={data.finderPageData}
    base=""
    perks={perksById}
    armours={Object.values(armoursById)}
    {findBuilds}
    {findAvailablePerks}
>
    {#snippet result(build)}
        <MiniBuild {build} />
    {/snippet}
</Finder>
