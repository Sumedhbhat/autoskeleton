<script setup lang="ts">
import type { User } from "../model";
defineProps<{ user: User }>();
</script>

<template>
  <img width="64" height="64" :src="user.avatar" alt="" />
</template>
