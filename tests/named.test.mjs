import assert from "node:assert/strict";
import { test } from "node:test";
import { transformAngular, transformSvelte } from "../demo/named/transform.mjs";
import { matchProps } from "../demo/named/props.ts";

test("matching uses the child's own keys and keeps falsy values", () => {
  assert.deepEqual(matchProps({ count: 0, active: false }, [{ count: null }, { active: true }]), ["count", "active"]);
  assert.throws(() => matchProps({ toString: "a" }, [{}]), /no matching prop/);
  assert.throws(() => matchProps({ key: "a" }, [{ key: "b" }]), /Unsupported/);
});

test("unknown keys fail before a missing prop can reach the child", () => {
  assert.throws(() => transformAngular(
    '<auto-skeleton [loading]="busy" [users]="rows"><user-list [userList]="users" /></auto-skeleton>',
  ), /no matching prop "users"/);
  assert.throws(() => transformSvelte(
    '<Skeleton loading={busy} users={rows}><UserList userList={users} /></Skeleton>',
  ), /no matching prop "users"/);
});

test("siblings sharing a prop keep distinct real values", () => {
  const angular = transformAngular(
    '<auto-skeleton [loading]="busy" [user]="pending"><user-avatar [user]="author" /><user-details [user]="reviewer" /></auto-skeleton>',
  );
  const svelte = transformSvelte(
    '<Skeleton loading={busy} user={pending}><Avatar user={author} /><UserDetails user={reviewer} /></Skeleton>',
  );
  for (const template of [angular, svelte]) {
    assert.match(template, /child0_user: \(author\)/);
    assert.match(template, /child1_user: \(reviewer\)/);
    assert.equal(template.match(/\(pending\)/g)?.length, 2);
  }
});
