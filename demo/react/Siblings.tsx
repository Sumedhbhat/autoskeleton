import { fake } from "@autoskeleton/react";
import { Skeleton } from "./NamedSkeleton";
import { Avatar, UserDetails, FriendList } from "./Parts";
import { makeUser, type ExampleProps } from "../model";

const fakeUser = makeUser(0);
const fakeFriends = fake.list(2, makeUser);

export function Siblings({ user, users, refreshing }: ExampleProps) {
  const loading = !user || !users || refreshing;
  return (
    <Skeleton loading={loading}
      user={fakeUser} friends={fakeFriends}>
      <Avatar user={user!} />
      <UserDetails user={user!} />
      <FriendList friends={users!} />
    </Skeleton>
  );
}
