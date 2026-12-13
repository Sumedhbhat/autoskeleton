import { fake } from "@autoskeleton/core";

export interface User {
  name: string;
  bio: string;
  avatar: string;
}

export interface ProfileProps {
  user: User | null;
  refreshing: boolean;
}

export const maya: User = {
  name: "Maya Rao",
  bio: "Illustrator and printmaker.\nBased in Bengaluru.",
  avatar: "/avatar.svg",
};

export type Example = "shared" | "named" | "siblings";

export interface ExampleProps extends ProfileProps {
  users: User[] | null;
}

export function makeUser(index: number): User {
  return {
    // Short names stay on one line like the two real names on a phone.
    name: fake.name(5 + index),
    bio: fake.lines(2, 26, index),
    avatar: fake.image(64, 64),
  };
}
