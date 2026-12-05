<script lang="ts" module>
import showdown from "showdown";

const converters = new Map<string, showdown.Converter>();

const converterFor = (classMap: { [key: string]: string }) => {
    const key = JSON.stringify(classMap);
    let converter = converters.get(key);
    if (!converter) {
        converter = new showdown.Converter({
            extensions: Object.keys(classMap).map((tag) => ({
                type: "output",
                regex: new RegExp(`<${tag}(.*)>`, "g"),
                replace: `<${tag} class="${classMap[tag]}" $1>`,
            })),
        });
        converters.set(key, converter);
    }

    return converter;
};
</script>

<script lang="ts">
import type { TranslatableString, ValuesType } from "$lib/data/types";
import { renderTemplate } from "$lib/utils/template-renderer";
import { translatableString } from "$lib/utils/translatable-string";
import RawHtml from "./RawHtml.svelte";

interface ValuesTextProps {
    class?: string;
    text: TranslatableString | null;
    values: ValuesType[];
    classOverwrite?: { [key: string]: string };
}

const { text, values, classOverwrite, ...rest }: ValuesTextProps = $props();

const converter = $derived(
    converterFor({ ol: "list-decimal pl-8 my-2", ul: "list-disc pl-8 my-2", p: "py-2", ...classOverwrite }),
);
</script>

<div class={"values-text " + (rest.class ?? "")}>
    <RawHtml content={converter.makeHtml(renderTemplate(translatableString(text), values))} />
</div>
