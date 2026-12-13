import { Component, input } from "@angular/core";
import type { User } from "../model.js";

@Component({
  selector: "user-list",
  host: { style: "display: contents" },
  template: `
    <aside>
      <h3>{{ title() }}</h3>
      <ul>@for (user of userList(); track user.name) { <li>{{ user.name }}</li> }</ul>
    </aside>
  `,
})
export class UserList {
  userList = input.required<User[]>();
  title = input.required<string>();
}
