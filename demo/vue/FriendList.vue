<script setup lang="ts">
import type { User } from "../model";
import UserList from "./UserList.vue";
defineProps<{ friends: User[] }>();
</script>

<template>
  <UserList :userList="friends" title="Friends" />
</template>
