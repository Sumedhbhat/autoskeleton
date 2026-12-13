import Siblings from "./Siblings.generated.svelte";
import { flushSync, mount } from "svelte";
import Profile from "./Profile.svelte";
import Named from "./Named.generated.svelte";
import type { Example, ExampleProps } from "../model";

export function start(target: HTMLElement, mode: Example) {
  const props = $state<ExampleProps>({ user: null, users: null, refreshing: false });
  if (mode === "siblings") mount(Siblings, { target, props });
  else if (mode === "named") mount(Named, { target, props });
  else mount(Profile, { target, props });
  return (next: ExampleProps) => flushSync(() => Object.assign(props, next));
}
