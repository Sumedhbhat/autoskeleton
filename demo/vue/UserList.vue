<script setup lang="ts">
import type { User } from "../model";
defineProps<{ userList: User[]; title: string }>();
</script>

<template>
  <aside>
    <h3>{{ title }}</h3>
    <ul><li v-for="user in userList" :key="user.name">{{ user.name }}</li></ul>
  </aside>
</template>
