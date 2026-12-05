<script lang="ts">
import { goto } from "$app/navigation";
import { page } from "$app/state";
import AppIcon from "$lib/components/AppIcon.svelte";
import HomeIcon from "$lib/components/icons/HomeIcon.svelte";
import NewIcon from "$lib/components/icons/NewIcon.svelte";
import BuildFinderIcon from "$lib/components/icons/BuildFinderIcon.svelte";
import SettingsIcon from "$lib/components/icons/SettingsIcon.svelte";
import GithubIcon from "$lib/components/icons/GithubIcon.svelte";
import DiscordIcon from "$lib/components/icons/DiscordIcon.svelte";
import SupportUsIcon from "$lib/components/icons/SupportUsIcon.svelte";
import { discordLink, githubLink, supportUsLink } from "$lib/constants";
import { switchTarget, systemById, systemForPath, systems, type GameSystem } from "$lib/systems";
import { lastSystem } from "$lib/state.svelte";
import { t } from "$lib/i18n.svelte";
import { onMount } from "svelte";

// the stored system is only applied after mount, the server renders Awakened and hydration must match
let mounted = $state(false);
onMount(() => {
    mounted = true;
});

const pathSystem = $derived(systemForPath(page.url.pathname));
const system = $derived(pathSystem ?? (mounted ? systemById($lastSystem) : systems[0]));

$effect(() => {
    if (pathSystem && pathSystem.id !== $lastSystem) {
        lastSystem.set(pathSystem.id);
    }
});

let switcher: HTMLDetailsElement | null = $state(null);
let summary: HTMLElement | null = $state(null);

const closeSwitcher = () => {
    switcher?.removeAttribute("open");
    summary?.focus();
};

const onSwitcherKey = (ev: KeyboardEvent) => {
    if (ev.key === "Escape" && switcher?.open) {
        closeSwitcher();
    }
};

const onSystemChange = (target: GameSystem) => {
    closeSwitcher();
    const url = switchTarget(page.url.pathname, target);
    if (url) {
        goto(url);
    } else {
        lastSystem.set(target.id);
    }
};

const onWindowClick = (ev: MouseEvent) => {
    if (switcher?.open && !switcher.contains(ev.target as Node)) {
        switcher.removeAttribute("open");
    }
};

const isActive = (href: string) => page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
</script>

<svelte:window onclick={onWindowClick} />

{#snippet link(href: string, label: string, Icon: typeof HomeIcon, external = false)}
    <li>
        <a {href} class:active={!external && isActive(href)} target={external ? "_blank" : undefined}>
            <Icon />
            {label}
        </a>
    </li>
{/snippet}

<aside class="flex flex-col w-64 h-dvh bg-base-200 border-r border-base-300 px-3 py-4 gap-4">
    <div class="px-3 pt-2">
        <AppIcon />
    </div>

    {#snippet face(name: string, patch: string)}
        <img class="w-6 h-6 opacity-70 light:invert" src="/icons/dauntless.png" alt="" />
        <span class="flex flex-col grow leading-tight text-left">
            <span class="text-sm font-semibold">{name}</span>
            <span class="text-xs text-base-content/60">{$t("menu-dauntless")} v{patch}</span>
        </span>
    {/snippet}

    <details class="dropdown w-full" bind:this={switcher}>
        <summary
            class="mx-1 flex items-center gap-3 rounded-btn border border-base-300 bg-base-100 px-3 py-2 cursor-pointer list-none hover:border-base-content/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            bind:this={summary}
            onkeydown={onSwitcherKey}
        >
            <span class="sr-only">{$t("menu-game-version")}:</span>
            {@render face(system.name, system.patch)}
            <svg class="w-4 h-4 opacity-60" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clip-rule="evenodd" />
            </svg>
        </summary>
        <ul class="dropdown-content menu z-40 mt-1 w-[calc(100%-0.5rem)] mx-1 p-1 gap-1 rounded-box border border-base-300 bg-base-100 shadow-lg">
            {#each systems as s}
                <li>
                    <button
                        class="flex items-center gap-3 px-2 py-2 {s.id === system.id ? 'bg-base-content/10' : ''}"
                        aria-pressed={s.id === system.id}
                        onclick={() => onSystemChange(s)}
                        onkeydown={onSwitcherKey}
                    >
                        {@render face(s.name, s.patch)}
                        {#if s.id === system.id}
                            <svg class="w-4 h-4 text-primary" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                <path fill-rule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.58l7.3-7.3a1 1 0 0 1 1.4 0Z" clip-rule="evenodd" />
                            </svg>
                        {/if}
                    </button>
                </li>
            {/each}
        </ul>
    </details>

    <ul class="menu p-0 w-full">
        {@render link("/", $t("menu-home"), HomeIcon)}
        {@render link(`${system.base}/b/new`, $t("menu-new-build"), NewIcon)}
        {@render link(`${system.base}/b/finder`, $t("menu-build-finder"), BuildFinderIcon)}
        {@render link("/settings", $t("menu-settings"), SettingsIcon)}
    </ul>

    <ul class="menu menu-sm p-0 w-full mt-auto text-base-content/70">
        {@render link(supportUsLink, $t("menu-support-us"), SupportUsIcon, true)}
        {@render link(discordLink, $t("menu-discord"), DiscordIcon, true)}
        {@render link(githubLink, $t("menu-github"), GithubIcon, true)}
    </ul>
</aside>
