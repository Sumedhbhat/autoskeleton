import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Profile } from "./Profile";
import { Named } from "./Named";
import { Siblings } from "./Siblings";
import type { Example, ExampleProps } from "../model";

export function start(target: HTMLElement, mode: Example) {
  const root = createRoot(target);
  const View = { shared: Profile, named: Named, siblings: Siblings }[mode];
  return (props: ExampleProps) => flushSync(() => root.render(<StrictMode><View {...props} /></StrictMode>));
}
