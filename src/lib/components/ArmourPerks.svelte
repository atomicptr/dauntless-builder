<script lang="ts">
import type { BuildArmourPiece } from "$lib/build/Build";
import { armourStatsForLevel, getCellPerks } from "$lib/data/levels";
import { armoursById, perksById } from "$lib/data";
import ItemPerks from "./ItemPerks.svelte";

interface Props {
    selected: BuildArmourPiece;
}

const { selected }: Props = $props();
const armour = $derived(selected.id !== 0 ? armoursById[selected.id] : null);
</script>

<ItemPerks itemPerks={armourStatsForLevel(armour, selected.level) ?? {}} cellPerks={getCellPerks(selected.cells)} perks={perksById} />
