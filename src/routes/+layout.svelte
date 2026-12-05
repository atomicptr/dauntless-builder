<script lang="ts">
import "../app.css";
import AppIcon from "$lib/components/AppIcon.svelte";
import DrawerMenu from "$lib/components/DrawerMenu.svelte";
import HamburgerIcon from "$lib/components/icons/HamburgerIcon.svelte";
import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
import Container from "$lib/components/Container.svelte";
import { drawerOpen, language, showLanguageWarning, theme } from "$lib/state.svelte";
import { afterNavigate } from "$app/navigation";
import { onMount } from "svelte";
import { browser } from "$app/environment";
import ExclamationTriangle from "$lib/components/icons/ExclamationTriangle.svelte";
import { i18nData, t } from "$lib/i18n.svelte";
import { crowdinLink } from "$lib/constants";
import { page } from "$app/state";
import { systemForPath } from "$lib/systems";

const { children } = $props();

const hasSufficientLanguageProgress = $derived((i18nData.__stats[$language]?.progress ?? 0) >= 95);
const pathSystem = $derived(systemForPath(page.url.pathname));

afterNavigate(() => {
    if (!$drawerOpen) {
        return;
    }
    drawerOpen.set(false);
});

onMount(() => {
    if (!browser) return;
    document.documentElement.dataset["theme"] = $theme;
});

theme.subscribe((theme) => {
    if (!browser) return;
    document.documentElement.dataset["theme"] = theme;
});

// tailwind classes to keep in memory: underline
</script>

<svelte:head>
    <title>Dauntless Builder</title>
</svelte:head>

<main data-theme={$theme}>
    <div class="drawer lg:drawer-open">
        <input id="drawer" type="checkbox" class="drawer-toggle" checked={$drawerOpen} />

        <div class="drawer-content flex flex-col min-w-0 overflow-x-clip" class:select-none={pathSystem !== null}>
            <div class="lg:hidden navbar w-full sticky top-0 z-20 bg-base-100 bg-opacity-90 backdrop-blur border-b border-base-200">
                <button class="btn btn-square btn-ghost" aria-label="menu" onclick={() => drawerOpen.update(val => !val)}>
                    {#if $drawerOpen}
                        <CloseIcon />
                    {:else}
                        <HamburgerIcon />
                    {/if}
                </button>
                <div class="mx-2 flex flex-row items-center gap-3">
                    <AppIcon />

                    {#if pathSystem}
                        <span class="badge badge-primary badge-outline">{pathSystem.name}</span>
                    {/if}
                </div>
            </div>

            <div class="px-3 pt-4 pb-12 sm:px-6 lg:px-10 lg:pt-8">
                <Container>
                    <noscript>
                        <div class="alert alert-error mb-4">
                            <ExclamationTriangle />
                            It looks like you have disabled JavaScript in your browser, this website requires JavaScript to run properly.
                        </div>
                    </noscript>

                    {#if $showLanguageWarning && $language !== "en" && !hasSufficientLanguageProgress}
                        <div class="alert alert-warning mb-4">
                            <ExclamationTriangle />
                            <div>
                                {@html $t("alert-translation-warning", {crowdinLink, language: $t(`page-settings-language-${$language}`)})}
                            </div>
                            <div>
                                <button class="btn btn-sm" onclick={() => showLanguageWarning.set(false)}>
                                    {$t("term-close")}
                                </button>
                            </div>
                        </div>
                    {/if}

                    {@render children()}
                </Container>
            </div>
        </div>

        <div class="drawer-side z-30">
            <button class="drawer-overlay lg:hidden" onclick={() => drawerOpen.set(false)} aria-label="close drawer"></button>

            <DrawerMenu />
        </div>
    </div>
</main>
