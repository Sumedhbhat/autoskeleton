import { Component, computed, input } from "@angular/core";
import { Skeleton, fake } from "@autoskeleton/angular";
import { UserCard } from "./UserCard.js";
import { UserList } from "./UserList.js";
import { makeUser, type User } from "../model.js";

@Component({
  selector: "profile-demo",
  imports: [Skeleton, UserCard, UserList],
  templateUrl: "./Named.generated.html",
})
export class Named {
  user = input<User | null>(null);
  users = input<User[] | null>(null);
  refreshing = input(false);
  loading = computed(() => !this.user() || !this.users() || this.refreshing());
  fakeUser = makeUser(0);
  fakeUsers = fake.list(2, makeUser);
}
