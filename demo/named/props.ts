// Shared by the React and Vue wrappers at render time and the two template experiments at build time.
export function matchProps(overrides: object, children: object[]) {
  const names = Object.keys(overrides);
  if (!names.length) throw new Error("Specify at least one named skeleton prop");
  for (const name of names) {
    if (!/^[A-Za-z_$][\w$]*$/.test(name) || ["children", "key", "ref", "__proto__"].includes(name)) {
      throw new Error(`Unsupported skeleton prop "${name}"`);
    }
    if (!children.some((child) => Object.hasOwn(child, name))) throw new Error(`Child has no matching prop "${name}"`);
  }
  return names;
}
