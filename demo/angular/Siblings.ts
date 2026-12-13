import { Component, input } from "@angular/core";
import { Skeleton } from "@autoskeleton/angular";
import { Named } from "./Named.js";
import type { User } from "../model.js";

@Component({
  selector: "user-avatar",
  host: { style: "display: contents" },
  template: '<img width="64" height="64" [src]="user().avatar" alt="" />',
})
class Avatar {
  user = input.required<User>();
}

@Component({
  selector: "user-details",
  host: { style: "display: contents" },
  template: '<div><h2>{{ user().name }}</h2><p>{{ user().bio }}</p></div>',
})
class UserDetails {
  user = input.required<User>();
}

@Component({
  selector: "friend-list",
  host: { style: "display: contents" },
  template: `
    <aside>
      <h3>Friends</h3>
      <ul>@for (friend of friends(); track friend.name) { <li>{{ friend.name }}</li> }</ul>
    </aside>
  `,
})
class FriendList {
  friends = input.required<User[]>();
}

@Component({
  selector: "profile-demo",
  imports: [Skeleton, Avatar, UserDetails, FriendList],
  templateUrl: "./Siblings.generated.html",
})
export class Siblings extends Named {
  fakeFriends = this.fakeUsers;
}
