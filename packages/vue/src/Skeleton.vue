<script setup lang="ts" generic="T">
import { computed, useTemplateRef, watchPostEffect } from "vue";
import { mountSkeleton, resolveSkeleton, type SkeletonProps } from "@autoskeleton/core";

const props = withDefaults(defineProps<SkeletonProps<T>>(), { injectStyles: true });
defineSlots<{ default(props: { value: T; loading: boolean }): unknown }>();

const state = computed(() => resolveSkeleton<T>(props));
const content = useTemplateRef<HTMLDivElement>("content");
const layer = useTemplateRef<HTMLSpanElement>("layer");

watchPostEffect((cleanup) => {
  if (content.value && layer.value) {
    cleanup(mountSkeleton(content.value, layer.value, props));
  }
});
</script>

<template>
  <div ref="content" data-autoskeleton="" style="display: contents"
    :style="{ visibility: state.loading ? 'hidden' : undefined }"
    :aria-busy="state.loading || undefined" :aria-hidden="state.loading || undefined"
    :inert="state.loading">
    <slot :value="state.value" :loading="state.loading" />
  </div>
  <template v-if="state.loading">
    <span ref="layer" data-autoskeleton-layer="" aria-hidden="true"></span>
    <span v-if="label" role="status" data-autoskeleton-sr="">{{ label }}</span>
  </template>
</template>
