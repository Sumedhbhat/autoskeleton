<script lang="ts">
  import type { User } from "../model";
  let { user }: { user: User } = $props();
</script>

<img width="64" height="64" src={user.avatar} alt="" />
