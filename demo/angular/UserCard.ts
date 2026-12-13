import { Component, input } from "@angular/core";
import type { User } from "../model.js";

@Component({
  selector: "user-card",
  host: { style: "display: contents" },
  template: `
    <article>
      <img width="64" height="64" [src]="user().avatar" alt="" />
      <h2>{{ user().name }}</h2>
      <p>{{ user().bio }}</p>
      <a href="mailto:maya@example.org">Email Maya</a>
    </article>
  `,
})
export class UserCard {
  user = input.required<User>();
}
