<script lang="ts">
  import type { User } from "../model";
  let { friends }: { friends: User[] } = $props();
</script>

<aside>
  <h3>Friends</h3>
  <ul>{#each friends as friend (friend.name)}<li>{friend.name}</li>{/each}</ul>
</aside>
