import { createApp, h, shallowRef } from "vue";
import Profile from "./Profile.vue";
import Named from "./Named.vue";
import Siblings from "./Siblings.vue";
import type { Example, ExampleProps } from "../model";

export function start(target: HTMLElement, mode: Example) {
  const state = shallowRef<ExampleProps>();
  const View = mode === "named" ? Named : Siblings;
  createApp(() => {
    const props = state.value;
    if (!props) return null;
    return mode === "shared"
      ? h(Profile, { user: props.user, refreshing: props.refreshing })
      : h(View, props);
  }).mount(target);
  return (props: ExampleProps) => { state.value = props; };
}
