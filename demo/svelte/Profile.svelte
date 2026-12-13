<script lang="ts">
  import { Skeleton, fake } from "@autoskeleton/svelte";
  import UserCard from "./UserCard.svelte";
  import type { ProfileProps } from "../model";

  let { user, refreshing }: ProfileProps = $props();
  const pending = {
    name: fake.name(),
    bio: fake.lines(2, 26),
    avatar: fake.image(64, 64),
  };
</script>

<Skeleton data={user} placeholder={pending}
  loading={refreshing} label="Loading profile">
  {#snippet children(person)}
    <UserCard user={person} />
  {/snippet}
</Skeleton>
