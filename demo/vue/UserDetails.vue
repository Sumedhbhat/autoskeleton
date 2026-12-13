<script setup lang="ts">
import type { User } from "../model";
defineProps<{ user: User }>();
</script>

<template>
  <div><h2>{{ user.name }}</h2><p>{{ user.bio }}</p></div>
</template>
