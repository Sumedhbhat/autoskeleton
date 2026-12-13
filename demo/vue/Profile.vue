<script setup lang="ts">
import { Skeleton, fake } from "@autoskeleton/vue";
import UserCard from "./UserCard.vue";
import type { ProfileProps } from "../model";

defineProps<ProfileProps>();
const pending = {
  name: fake.name(),
  bio: fake.lines(2, 26),
  avatar: fake.image(64, 64),
};
</script>

<template>
  <Skeleton :data="user" :placeholder="pending"
    :loading="refreshing" label="Loading profile"
    v-slot="{ value: person }">
    <UserCard :user="person" />
  </Skeleton>
</template>
