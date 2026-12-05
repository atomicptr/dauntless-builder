<script lang="ts">
import HomeIcon from "$lib/components/icons/HomeIcon.svelte";
import NewIcon from "$lib/components/icons/NewIcon.svelte";
import BuildFinderIcon from "$lib/components/icons/BuildFinderIcon.svelte";
import MetaBuildsIcon from "$lib/components/icons/MetaBuildsIcon.svelte";
import SettingsIcon from "$lib/components/icons/SettingsIcon.svelte";
import GithubIcon from "$lib/components/icons/GithubIcon.svelte";
import DiscordIcon from "$lib/components/icons/DiscordIcon.svelte";
import SupportUsIcon from "$lib/components/icons/SupportUsIcon.svelte";
import { discordLink, githubLink, lastPatch, supportUsLink } from "$lib/constants";
import PatchIcon from "./icons/PatchIcon.svelte";
import { t } from "$lib/i18n.svelte";
</script>

<ul class="menu w-80 p-4 bg-base-100 sticky top-0 z-20 bg-opacity-90 backdrop-blur min-h-screen lg:min-h-max">
    <div class="w-full block lg:hidden" style="height: 68px !important;"></div>

    <li>
        <a href="/">
            <HomeIcon />
            { $t("menu-home") }
        </a>
    </li>

    <li>
        <a href="/b/new">
            <NewIcon />
            { $t("menu-new-build") }
        </a>
    </li>
    <li>
        <a href="/b/finder">
            <BuildFinderIcon />
            { $t("menu-build-finder") }
        </a>
    </li>

    <li></li>

    <li>
        <a href="/b/meta">
            <MetaBuildsIcon />
            { $t("menu-meta-builds") }
        </a>
    </li>

    <li></li>

    <li>
        <a href="/settings">
            <SettingsIcon />
            { $t("menu-settings") }
        </a>
    </li>

    <li></li>

    <li>
        <a href={supportUsLink} target="_blank">
            <SupportUsIcon />
            { $t("menu-support-us") }
        </a>
    </li>
    <li>
        <a href={discordLink} target="_blank">
            <DiscordIcon />
            { $t("menu-discord") }
        </a>
    </li>
    <li>
        <a href={githubLink} target="_blank">
            <GithubIcon />
            { $t("menu-github") }
        </a>
    </li>

    <li></li>

    <li>
        <span>
            <PatchIcon />
            { $t("menu-dauntless") } v{lastPatch}
        </span>
    </li>
</ul>
