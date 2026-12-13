import type { User } from "../model";

export function Avatar({ user }: { user: User }) {
  return <img width="64" height="64" src={user.avatar} alt="" />;
}

export function UserDetails({ user }: { user: User }) {
  return <div><h2>{user.name}</h2><p>{user.bio}</p></div>;
}

export function FriendList({ friends }: { friends: User[] }) {
  return (
    <aside>
      <h3>Friends</h3>
      <ul>{friends.map((friend) => <li key={friend.name}>{friend.name}</li>)}</ul>
    </aside>
  );
}
