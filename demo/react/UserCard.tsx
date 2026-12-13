import type { User } from "../model";

export function UserCard({ user }: { user: User }) {
  return (
    <article>
      <img width="64" height="64" src={user.avatar} alt="" />
      <h2>{user.name}</h2>
      <p>{user.bio}</p>
      <a href="mailto:maya@example.org">Email Maya</a>
    </article>
  );
}
