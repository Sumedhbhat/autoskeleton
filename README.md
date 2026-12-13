# Autoskeleton

Wrap an existing component and pass a placeholder with the same shape as your data.
Autoskeleton renders that component invisibly, measures the DOM, then draws text bars,
media, controls and card surfaces in place. When the data arrives, the same component
receives it and becomes visible.

## Choose one adapter

| App | Package | Working example | Code screenshot |
| --- | --- | --- | --- |
| React 18.3 or 19 | `@autoskeleton/react` | [Profile.tsx](demo/react/Profile.tsx) | [React](assets/react.png) |
| Angular 22.3 | `@autoskeleton/angular` | [Profile.ts](demo/angular/Profile.ts) | [Angular](assets/angular.png) |
| Svelte 5.46.4+ | `@autoskeleton/svelte` | [Profile.svelte](demo/svelte/Profile.svelte) | [Svelte](assets/svelte.png) |
| Vue 3.5+ | `@autoskeleton/vue` | [Profile.vue](demo/vue/Profile.vue) | [Vue](assets/vue.png) |

The 0.2 workspace builds all four adapters. Each depends on `@autoskeleton/core`,
which has no runtime dependencies or framework imports. Install only the adapter
for your app. To try this checkout before release, run `npm ci` and `npm run dev`
with Node 24.15+ (24.x). Switch frameworks and try Loading, Loaded and Refreshing.

The playground also includes a [named props experiment](demo/named/README.md).
It shows how to replace matching props on several direct children during loading.
Those examples use demo-only wrappers or template transforms.

### React

```tsx
import { Skeleton, fake } from "@autoskeleton/react";

const pending = { name: fake.name(), bio: fake.lines(2, 26), avatar: fake.image(64, 64) };

<Skeleton data={user} placeholder={pending}>
  {(person) => <UserCard user={person} />}
</Skeleton>
```

### Angular

Import the standalone `Skeleton` in the component that owns the data.
Use a template reference to read its typed value.

```ts
import { Component, input } from "@angular/core";
import { Skeleton, fake } from "@autoskeleton/angular";
import { UserCard } from "./UserCard";
import type { User } from "./model";

@Component({
  imports: [Skeleton, UserCard],
  template: `
    <auto-skeleton #state [data]="user()" [placeholder]="pending">
      <user-card [user]="state.value()" />
    </auto-skeleton>
  `,
})
export class Profile {
  user = input<User | null>(null);
  pending = { name: fake.name(), bio: fake.lines(2, 26), avatar: fake.image(64, 64) };
}
```

### Svelte

```svelte
<script lang="ts">
  import { Skeleton, fake } from "@autoskeleton/svelte";
  import UserCard from "./UserCard.svelte";
  import type { User } from "./model";

  let { user }: { user: User | null } = $props();
  const pending = { name: fake.name(), bio: fake.lines(2, 26), avatar: fake.image(64, 64) };
</script>

<Skeleton data={user} placeholder={pending}>
  {#snippet children(person)}
    <UserCard user={person} />
  {/snippet}
</Skeleton>
```

### Vue

```vue
<script setup lang="ts">
import { Skeleton, fake } from "@autoskeleton/vue";
import UserCard from "./UserCard.vue";
import type { User } from "./model";

defineProps<{ user: User | null }>();
const pending = { name: fake.name(), bio: fake.lines(2, 26), avatar: fake.image(64, 64) };
</script>

<template>
  <Skeleton :data="user" :placeholder="pending" v-slot="{ value: person }">
    <UserCard :user="person" />
  </Skeleton>
</template>
```

## Loading and refreshing

| Data | Optional `loading` input | Value received by the component | What the user sees |
| --- | --- | --- | --- |
| `null` or `undefined` | Any | Placeholder | Skeleton |
| Available | Omitted or false | Actual data | Component |
| Available | True | Actual data | Skeleton measured from the current content |

Empty arrays, empty strings, zero and false are loaded values. Handle an error
or an intentional null result outside the wrapper. On a refresh, keep your
existing data and pass `loading` to hide it temporarily.

**Your component runs while loading.** Keep network calls and analytics outside
it, or guard them with the second argument to the React render function or
Svelte snippet. Vue exposes `loading` in the slot and Angular exposes
`state.busy()`. The library makes the measured content inert and hides it
from assistive technology. Keep refresh controls outside the wrapper so they
retain keyboard focus. Pass `label="Loading profile"` to keep a status region
mounted and update its text on refresh. Initial announcements depend on the
screen reader. Apply classes, IDs and data attributes to your own content or
a parent element. The adapters do not guarantee attribute forwarding.

For a steady handoff, match the expected row count and text wrapping and set
image dimensions. If an image is still loading when data arrives, the core
keeps its box filled with the skeleton color until it decodes or fails. This
does not reserve space for unknown rows or block the rest of the component.

## Placeholder catalog

Every adapter exports the same deterministic `fake` helpers. Match the fields,
image dimensions and approximate text lengths of real items. Newlines need
`white-space: pre-line` or `pre-wrap` to produce explicit line breaks.

| Helper | Result |
| --- | --- |
| `fake.text(length = 24, seed?)` | Roughly that many characters |
| `fake.lines(count = 3, length = 48, seed?)` | Newline-separated text with a shorter last line |
| `fake.sentence(words = 10, seed?)` | One sentence |
| `fake.paragraph(sentences = 3, seed?)` | Sentences of varying lengths |
| `fake.name(seed?)`, `fake.email(seed?)` | Two words or an example.com address |
| `fake.number(digits = 3)` | A number such as 888 |
| `fake.date()` | A fixed ISO timestamp |
| `fake.image(width = 400, height = 300)` | A transparent SVG data URL with intrinsic dimensions |
| `fake.id(index)`, `fake.id(index, "number")` | A stable string key or a negative integer |
| `fake.list(count, make)` | An array created by calling `make(index)` |

### Lists

Pass an array as the placeholder for a component that accepts an array.

```ts
const pendingUsers = fake.list(5, (i) => ({
  id: fake.id(i),
  name: fake.name(i),
  bio: fake.text(40 + i * 9, i),
  avatar: fake.image(64, 64),
}));
```

| Framework | Wrap the existing list |
| --- | --- |
| React | `<Skeleton data={users} placeholder={pendingUsers}>{rows => <UserList users={rows} />}</Skeleton>` |
| Angular | `<auto-skeleton #s [data]="users()" [placeholder]="pendingUsers"><user-list [users]="s.value()" /></auto-skeleton>` |
| Svelte | `<Skeleton data={users} placeholder={pendingUsers}>{#snippet children(rows)}<UserList users={rows} />{/snippet}</Skeleton>` |
| Vue | `<Skeleton :data="users" :placeholder="pendingUsers" v-slot="{ value: rows }"><UserList :users="rows" /></Skeleton>` |

Keep loaded pages outside the wrapper when adding another page. Wrap the
whole list or table so its children stay valid HTML. The content wrapper is
a `div` with `display: contents`. It cannot go directly inside a `tbody` or `ul`.
Content rendered elsewhere through a portal is outside the measured subtree.

### Siblings and nested lists

When several components load together, share one value across them. When a
list has its own request, give it a nested wrapper. In this Vue example the
avatar and details appear as soon as the user arrives. The friends can keep
loading in place. Use `pending` and `pendingUsers` from the examples above.

```vue
<Skeleton :data="user" :placeholder="pending" v-slot="{ value: person }">
  <Avatar :user="person" />
  <UserDetails :user="person" />
  <Skeleton :data="friends" :placeholder="pendingUsers" v-slot="{ value: rows }">
    <FriendList :friends="rows" />
  </Skeleton>
</Skeleton>
```

For a single request with nested data, put the array in the placeholder
itself, for example `{ ...pending, friends: pendingUsers }`. Pass
`person.friends` straight to the list inside the outer wrapper.

## Appearance and server rendering

- Set `animation` to `shimmer` (default), `pulse` or `none`. Reduced motion disables animation.
- Set CSS variables on an ancestor of the wrapper, including `--autoskeleton-color`,
  `--autoskeleton-highlight`, `--autoskeleton-radius`, `--autoskeleton-text-radius`,
  `--autoskeleton-duration` and `--autoskeleton-z`.
- Add `data-skeleton="block"` for charts, `"text"` for one bar, `"surface"` for
  a panel, `"ignore"` to skip a subtree or `"keep"` for static decoration.
  Kept elements are still inert.
- All adapters render the hidden content on the server. Import the adapter's
  `styles.css` entry in your global stylesheet or app entry point for a CSS
  approximation before hydration. Set `injectStyles` to false when supplying CSS.
  Otherwise the core injects styles once on the client, with an optional `nonce`.
  Positions and sizes use inline styles.

## Migrating from the React 0.1 API

0.2 is a breaking release. Use the same data and placeholder pattern for
single items and lists. Replace `usePlaceholder` and `SkeletonList` with the
wrapper and `fake.list`. Pass the busy flag down in place of `useSkeleton`.
Move fetching and Suspense handling outside the adapter. The old provider,
Suspense helpers, layout cache, automatic fade, custom wrapper tags and
loading-only child API are removed. Use CSS variables and component inputs
for configuration. The historical React evaluations in `evals/` target 0.1.

## Development

```sh
npm ci
npm run dev             # playground with the actual example source
npm run lint
npm run typecheck       # builds all packages and checks TS, Angular, Svelte and Vue
npm run test:ssr        # core and framework server rendering tests after build
npx playwright install chromium
npm test                # builds the packages and runs browser tests
npm run check:package   # validate package contents and declarations
mkdir -p dist
npm pack --workspaces --pack-destination dist
node scripts/test-tarballs.mjs  # rerun server tests against the packed files
```

Run `CAPTURE=1 npm test` to regenerate the example screenshots. To try a local
tarball in another project, install the core tarball and the relevant adapter
tarball together. Release CI stamps the same version on every package and
pins the adapters to that exact core version. npm publication is opt-in.

### Maintaining an adapter

Shared loading rules, measurements and image handling live in `packages/core`.
Each adapter owns its framework's markup and lifecycle. The playground keeps
the same directory names under `demo/`. Its [framework entries](demo/frameworks.ts)
select the app and source files and drive the browser test matrix.

1. Add `packages/<name>` to the root workspaces after core. Give the adapter
   an exact dependency on the core version and declare its framework as a peer.
2. Use `resolveSkeleton` to select the value and busy flag. Keep the content
   mounted in a `data-autoskeleton` wrapper with `display: contents`. While
   busy, set `aria-busy`, `aria-hidden`, `inert` and `visibility: hidden`.
   Render the `data-autoskeleton-layer` sibling only while busy. Keep a labeled
   status region outside both elements and clear its text on reveal.
3. Call `mountSkeleton` after rendering busy content and before paint. Run its
   cleanup when leaving that state or unmounting. Commit the new busy flag
   and image source in the same update. A microtask checks which images still
   need a fill before the browser paints.
4. Add the examples and register their lazy imports in `demo/frameworks.ts`.
   Add the native server renderer to `tests/ssr.test.mjs`. Run the checks above
   and verify the oldest supported framework version in CI.
5. Add the example and screenshot to the adapter table. Release CI derives
   package order from the root workspaces, with core first. Each new npm
   package needs its initial publication and trusted publisher setup.

MIT © Sumedh Bhat
