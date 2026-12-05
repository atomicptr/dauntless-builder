<script lang="ts">
import { serialize, type Build } from "$lib/build/Build";
import { buildPerkSet } from "$lib/build/perks";
import { armoursById, lanternCoresById, perksById, weaponsById } from "$lib/data";
import { armourTypeValues } from "$lib/data/types";
import { translatableString } from "$lib/utils/translatable-string";
import BuildCard from "./BuildCard.svelte";

interface Props {
    title?: string;
    build: Build;
    link?: string;
}

const { title, build, link }: Props = $props();

const weapons = $derived([build.weapon1.id, build.weapon2.id].filter((id) => id in weaponsById).map((id) => weaponsById[id]));

const icons = $derived(
    [...weapons, ...armourTypeValues.map((type) => armoursById[build[type].id]), lanternCoresById[build.lanternCore.id]]
        .filter((item) => item)
        .map((item) => ({
            src: item.icon ?? `/icons/${"type" in item ? item.type : "lantern"}.png`,
            alt: translatableString(item.name),
        })),
);
</script>

<BuildCard
    title={title ?? weapons.map((w) => translatableString(w.name)).join(" / ")}
    {icons}
    perkSet={buildPerkSet(build)}
    perks={perksById}
    link={link ?? `/b/${serialize(build).unwrapOr("")}`}
/>
