<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
    children: Snippet;
}

const { children }: Props = $props();
</script>

<div class="w-full max-w-7xl mx-auto">
    {@render children()}
</div>
