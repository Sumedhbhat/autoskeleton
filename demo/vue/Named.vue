<script setup lang="ts">
import { computed } from "vue";
import { fake } from "@autoskeleton/vue";
import { Skeleton } from "./NamedSkeleton";
import UserCard from "./UserCard.vue";
import UserList from "./UserList.vue";
import { makeUser, type ExampleProps } from "../model";

const { user, users, refreshing } = defineProps<ExampleProps>();
const loading = computed(() => !user || !users || refreshing);
const fakeUser = makeUser(0);
const fakeUsers = fake.list(2, makeUser);
</script>

<template>
  <Skeleton :loading="loading" :user="fakeUser">
    <UserCard :user="user!" />
  </Skeleton>
  <Skeleton :loading="loading" :userList="fakeUsers">
    <UserList :userList="users!" title="Team" />
  </Skeleton>
</template>
