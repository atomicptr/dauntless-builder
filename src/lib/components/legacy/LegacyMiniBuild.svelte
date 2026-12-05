<script lang="ts">
import BuildCard from "$lib/components/BuildCard.svelte";
import { armourTypeValues } from "$lib/data/types";
import { legacyBuildPerks } from "$lib/legacy/rules";
import type { LegacyBuild, LegacySystem } from "$lib/legacy/types";
import { translatableString } from "$lib/utils/translatable-string";

interface Props {
    system: LegacySystem;
    build: LegacyBuild;
}

const { system, build }: Props = $props();
const data = $derived(system.data);
const weapon = $derived(data.weapons[build.weapon.id]);

const icons = $derived(
    [
        weapon,
        ...armourTypeValues.map((type) => data.armours[build[type].id]),
        data.lanterns[build.lantern.id],
        data.omnicells[build.omnicell],
    ]
        .filter((item) => item)
        .map((item) => ({ src: item.icon ?? "/icons/placeholder.svg", alt: translatableString(item.name) })),
);
</script>

<BuildCard
    title={weapon ? translatableString(weapon.name) : undefined}
    {icons}
    perkSet={legacyBuildPerks(data, build)}
    perks={data.perks}
    link={`${system.base}/b/${system.serialize(build)}`}
/>
