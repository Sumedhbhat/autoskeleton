import { Component, input } from "@angular/core";
import { Skeleton, fake } from "@autoskeleton/angular";
import { UserCard } from "./UserCard.js";
import type { User } from "../model.js";

@Component({
  selector: "profile-demo",
  imports: [Skeleton, UserCard],
  template: `
    <auto-skeleton #state [data]="user()"
      [placeholder]="pending" [loading]="refreshing()"
      label="Loading profile">
      <user-card [user]="state.value()" />
    </auto-skeleton>
  `,
})
export class Profile {
  user = input<User | null>(null);
  refreshing = input(false);
  pending = {
    name: fake.name(),
    bio: fake.lines(2, 26),
    avatar: fake.image(64, 64),
  };
}
