import { fake } from "@autoskeleton/react";
import { Skeleton } from "./NamedSkeleton";
import { UserCard } from "./UserCard";
import { UserList } from "./UserList";
import { makeUser, type ExampleProps } from "../model";

const fakeUser = makeUser(0);
const fakeUsers = fake.list(2, makeUser);

export function Named({ user, users, refreshing }: ExampleProps) {
  const loading = !user || !users || refreshing;
  return (
    <>
      <Skeleton loading={loading} user={fakeUser}>
        <UserCard user={user!} />
      </Skeleton>

      <Skeleton loading={loading} userList={fakeUsers}>
        <UserList userList={users!} title="Team" />
      </Skeleton>
    </>
  );
}
