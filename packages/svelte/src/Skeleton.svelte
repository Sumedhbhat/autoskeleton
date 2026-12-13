<script lang="ts" generics="T">
  import type { Snippet } from "svelte";
  import { mountSkeleton, resolveSkeleton, type SkeletonProps } from "@autoskeleton/core";

  let { children, data, placeholder, loading, animation, label, injectStyles, nonce }:
    SkeletonProps<T> & { children: Snippet<[T, boolean]> } = $props();

  const resolved = $derived(resolveSkeleton({ data, placeholder, loading }));
  let content: HTMLDivElement;
  let layer = $state<HTMLSpanElement>();

  $effect(() => {
    if (layer) return mountSkeleton(content, layer, { animation, injectStyles, nonce });
  });
</script>

<div bind:this={content} data-autoskeleton="" style="display: contents"
  style:visibility={resolved.loading ? "hidden" : undefined}
  aria-busy={resolved.loading || undefined} aria-hidden={resolved.loading || undefined} inert={resolved.loading}>
  {@render children(resolved.value, resolved.loading)}
</div>
{#if resolved.loading}
  <span bind:this={layer} data-autoskeleton-layer="" aria-hidden="true"></span>
{/if}
{#if label}<span role="status" data-autoskeleton-sr="">{resolved.loading ? label : ""}</span>{/if}
