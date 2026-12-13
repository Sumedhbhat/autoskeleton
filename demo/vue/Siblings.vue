<script setup lang="ts">
import { fake } from "@autoskeleton/vue";
import { Skeleton } from "./NamedSkeleton";
import Avatar from "./Avatar.vue";
import UserDetails from "./UserDetails.vue";
import FriendList from "./FriendList.vue";
import { makeUser, type ExampleProps } from "../model";

defineProps<ExampleProps>();
const fakeUser = makeUser(0);
const fakeFriends = fake.list(2, makeUser);
</script>

<template>
  <Skeleton :loading="!user || !users || refreshing"
    :user="fakeUser" :friends="fakeFriends">
    <Avatar :user="user!" />
    <UserDetails :user="user!" />
    <FriendList :friends="users!" />
  </Skeleton>
</template>
