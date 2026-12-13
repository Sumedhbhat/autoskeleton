import type { User } from "../model";

export function UserList({ userList, title }: { userList: User[]; title: string }) {
  return (
    <aside>
      <h3>{title}</h3>
      <ul>{userList.map((user) => <li key={user.name}>{user.name}</li>)}</ul>
    </aside>
  );
}
