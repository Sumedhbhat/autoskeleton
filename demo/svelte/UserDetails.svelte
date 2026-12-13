<script lang="ts">
  import type { User } from "../model";
  let { user }: { user: User } = $props();
</script>

<div><h2>{user.name}</h2><p>{user.bio}</p></div>
