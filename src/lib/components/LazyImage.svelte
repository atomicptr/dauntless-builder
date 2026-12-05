<script lang="ts">
import { dev } from "$app/environment";
import { cdnBase } from "$lib/constants";
import { onMount } from "svelte";

interface Props {
    src: string;
    class?: string;
    alt?: string;
}

let observer: IntersectionObserver | null = $state(null);
let element: HTMLElement | null = $state(null);

let load = $state(false);

const { src, alt, ...rest }: Props = $props();

const url = $derived(dev ? src.replace(cdnBase, "") : src);

const fallback = "/icons/placeholder.svg";
const onError = (ev: Event) => {
    const img = ev.currentTarget as HTMLImageElement;
    if (!img.src.endsWith(fallback)) {
        img.src = fallback;
    }
};

onMount(() => {
    if (!element) {
        return;
    }

    observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                load = true;
            }
        });
    });

    observer.observe(element);

    return () => {
        if (!element) {
            return;
        }
        observer?.unobserve(element);
    };
});
</script>

<div class="shrink-0" bind:this={element}>
    {#if load}
        <img src={url} {alt} title={alt} class={rest.class} onerror={onError} />
    {:else}
        <div class={"skeleton " + (rest.class ?? "")}></div>
    {/if}
</div>
