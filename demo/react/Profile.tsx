import { Skeleton, fake } from "@autoskeleton/react";
import { UserCard } from "./UserCard";
import type { ProfileProps } from "../model";

const pending = {
  name: fake.name(),
  bio: fake.lines(2, 26),
  avatar: fake.image(64, 64),
};

export function Profile({ user, refreshing }: ProfileProps) {
  return (
    <Skeleton data={user} placeholder={pending}
      loading={refreshing} label="Loading profile">
      {(person) => <UserCard user={person} />}
    </Skeleton>
  );
}
