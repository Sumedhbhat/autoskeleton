# Named props experiment

Run `npm run dev` at the repository root, select **Named props** or **Three siblings** and switch
between React, Angular, Svelte and Vue. The source panel shows the authored template.
The experiment is local to the demo. The published entry points keep the shared API.

## What happens to the child

```tsx
const fakeUser = makeUser(0);
const fakeUsers = fake.list(2, makeUser);

<Skeleton loading={loading} user={fakeUser}>
  <UserCard user={user!} />
</Skeleton>

<Skeleton loading={loading} userList={fakeUsers}>
  <UserList userList={users!} title="Team" />
</Skeleton>
```

While loading, the wrapper substitutes only matching props. While loaded, the
children receive the original values. Refreshing deliberately substitutes the
fakes again, even if previous data exists. The card and list keep their DOM
identity. The title stays “Team” throughout.

The `!` in these examples tells TypeScript that the child expects a non-null
value. It performs no runtime check. The demo sets loading whenever either
input is missing. The real prop expressions must be safe to evaluate in React and Vue,
so avoid dereferencing a missing object inside JSX or a Vue binding. The child still runs with
fake values, including any effects.

## Three siblings

```tsx
<Skeleton loading={loading} user={fakeUser} friends={fakeFriends}>
  <Avatar user={user!} />
  <UserDetails user={user!} />
  <FriendList friends={users!} />
</Skeleton>
```

In this experiment the wrapper matches prop names across all its direct
children. Both the avatar and details receive the fake user. Only the list
receives the fake friends. Each child keeps its own real expression, even
when two children use the same prop name. The wrapper draws one layer over
all three. Separate wrappers still make sense for independent loading states.

The demo uses two fake rows for two real rows. It reserves the same space for
the image and text in both states. The example uses a 140 ms browser view
transition on reveal when supported and motion is allowed. This transition
is local to the demo. The shared core covers a pending image with the skeleton
color until it decodes or fails, so the rest of the content can appear immediately.

## Findings

| Framework | What I verified | Implementation |
| --- | --- | --- |
| React 19 | [cloneElement](https://react.dev/reference/react/cloneElement) shallowly merges props before React renders the direct child. No compiler changes were needed. | [Wrapper](../react/NamedSkeleton.tsx) and [usage](../react/Named.tsx) |
| Angular 22 | The unmodified compiler reported NG8002 for both bindings. [Inputs are static](https://angular.dev/guide/components/inputs) and [projection](https://angular.dev/guide/components/content-projection) does not hand the wrapper a mutable input map. | [Angular template](../angular/Named.html) and [component](../angular/Named.ts) |
| Svelte 5 | Inspecting the compiler output showed the [implicit children snippet](https://svelte.dev/docs/svelte/snippet) closing over the original user. Passing a different user to the wrapper alone leaves that value unchanged. | [Svelte template](../svelte/Named.svelte.in) |
| Vue 3.5 | [cloneVNode](https://vuejs.org/api/render-function.html#clonevnode) replaces matching props on the direct components returned by the slot. Use the same spelling on both sides, including camelCase. | [Wrapper](../vue/NamedSkeleton.ts) and [siblings](../vue/Siblings.vue) |

For Angular and Svelte, [the demo compiler](transform.mjs) reads the framework
syntax trees and pairs each named expression with the matching child input.
It builds the two records and value bindings consumed by the existing adapters.
Run `npm run demo:compile` again after editing a template. The generated files
include `Named` and `Siblings` templates with the `.generated.html` and
`.generated.svelte` suffixes.

The prototype handles direct component children, explicit named bindings,
`loading` and an optional static `label`. It rejects unmatched names. The transform only visits top-level wrappers. Spreads,
nested templates, source maps, editor integration and automatic rebuilds are
outside this experiment. React and Vue check names at runtime. Neither wrapper verifies
the override types against the child. For a public release the Angular and
Svelte syntax would need opt-in tooling in each consuming app.

## Verification

- `npm test` checks the initial null state, loaded values, refresh, DOM identity,
  an unrelated prop and removal of the measured layers in Chromium. It also
  holds the avatar request open and checks layout and coverage across animation
  frames at desktop and mobile widths.
- `npm run test:ssr` after building checks the server output for all four
  adapters, errors for mismatched prop names and distinct bindings for siblings.
- `npm run typecheck` checks the generated Angular and Svelte templates, Vue files and TSX.
