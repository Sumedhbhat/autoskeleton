---
name: autoskeleton
description: Add measured loading skeletons to existing React, Angular, Svelte or Vue components with Autoskeleton 0.2. Use when replacing hand-built placeholders, loading spinners or blank loading states.
---

# Autoskeleton

Choose the adapter for the existing framework. Import `Skeleton` and `fake`
from `@autoskeleton/react`, `@autoskeleton/angular`, `@autoskeleton/svelte` or `@autoskeleton/vue`.
Keep data fetching outside the wrapper. The original component runs during
loading and receives a placeholder with the same shape as its input.

1. Identify every property the component reads, including nested fields,
   image dimensions, arrays and fields formatted as dates or numbers.
2. Build stable placeholders. Match realistic text lengths and their variation.
   Use `fake.text(36)`, `fake.lines(2, 30)` for pre-line text, `fake.sentence(8)`,
   `fake.paragraph(2)`, `fake.name()`, `fake.email()`, `fake.number(3)`,
   `fake.image(64, 64)` and `fake.date()`. Supply domain-specific values yourself.
3. Wrap the existing component once. Nullish data selects the placeholder.
   Empty arrays and zero are real data. For refetches keep data and pass
   `loading`. Handle errors and intentional null results outside the wrapper.
4. Guard requests, analytics, subscriptions and writes when busy. Content
   stays mounted and inert. Use `label` for a loading announcement.
5. Test loading, loaded, empty, failure and refresh states at narrow and wide
   widths. Verify the actual controls become interactive only when loaded.

## React

```tsx
<Skeleton data={user} placeholder={pending} label="Loading profile">
  {(person, busy) => <UserCard user={person} paused={busy} />}
</Skeleton>
```

## Angular

Add the standalone `Skeleton` to the parent's imports.

```html
<auto-skeleton #s [data]="user()" [placeholder]="pending" label="Loading profile">
  <user-card [user]="s.value()" [paused]="s.busy()" />
</auto-skeleton>
```

## Svelte 5

```svelte
<Skeleton data={user} placeholder={pending} label="Loading profile">
  {#snippet children(person, busy)}
    <UserCard user={person} paused={busy} />
  {/snippet}
</Skeleton>
```

## Vue 3.5+

```vue
<Skeleton :data="user" :placeholder="pending" label="Loading profile"
  v-slot="{ value: person, loading }">
  <UserCard :user="person" :paused="loading" />
</Skeleton>
```

Here `paused` represents an optional input on a component that performs side
effects. Omit it for a purely presentational card.

For lists use `fake.list(5, i => ({ id: fake.id(i), name: fake.name(i) }))`
as the array placeholder. Use `fake.id(i, "number")` for numeric keys. Wrap
the entire list or table to keep a valid DOM. For pagination, keep existing
rows visible and put a separate pending list after the loaded list. Never put
the wrapper's `div` directly inside a `ul`, `ol`, `table` or `tbody`.

Use `data-skeleton="block"` for charts and `data-skeleton="ignore"` for
irrelevant subtrees. Customize with `animation="pulse"`, `animation="none"`
or ancestor CSS variables like `--autoskeleton-color`. For SSR import the
adapter's `styles.css` and disable style injection when supplying CSS globally.
