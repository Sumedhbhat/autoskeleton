import "@angular/compiler";
import { bootstrapApplication } from "@angular/platform-browser";
import { Profile } from "./Profile.js";
import { Named } from "./Named.js";
import { Siblings } from "./Siblings.js";
import type { Example, ExampleProps } from "../model.js";

export async function start(_target: HTMLElement, mode: Example) {
  const app = await bootstrapApplication({ shared: Profile, named: Named, siblings: Siblings }[mode]);
  const profile = app.components[0]!;
  return ({ user, users, refreshing }: ExampleProps) => {
    profile.setInput("user", user);
    if (mode !== "shared") profile.setInput("users", users);
    profile.setInput("refreshing", refreshing);
    app.tick();
  };
}
