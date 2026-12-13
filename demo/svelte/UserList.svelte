<script lang="ts">
  import type { User } from "../model";
  let { userList, title }: { userList: User[]; title: string } = $props();
</script>

<aside>
  <h3>{title}</h3>
  <ul>{#each userList as user (user.name)}<li>{user.name}</li>{/each}</ul>
</aside>
