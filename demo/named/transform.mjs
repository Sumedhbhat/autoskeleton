// Prototype only. Both compilers see their ordinary, typed Autoskeleton API.
// Only top-level wrappers with direct component children are in scope.
import { parseTemplate, TmplAstElement } from "@angular/compiler";
import { parse } from "svelte/compiler";
import { matchProps } from "./props.ts";

function replace(source, edits) {
  for (const { start, end, text } of edits.sort((a, b) => b.start - a.start)) {
    source = source.slice(0, start) + text + source.slice(end);
  }
  return source;
}

// Move each pair of matching expressions into the adapter's real and
// placeholder records. Leave every other child binding exactly as written.
function rewrite(source, wrappers, angular) {
  const edits = wrappers.map(({ start, end, wrapper, children, label }, index) => {
    const { loading, ...overrides } = wrapper;
    if (!loading) throw new Error("A loading expression is required");
    const names = matchProps(overrides, children.map((child) => child.bindings));
    const id = `autoskeletonValue${index}`;
    if (source.includes(id)) throw new Error(`Reserved name: ${id}`);
    // Distinct slots preserve the original expressions even when two
    // children use the same prop name (e.g. author and reviewer).
    const realFields = [];
    const fakeFields = [];
    const body = children.map(({ start, end, bindings }, i) => {
      const edits = names.filter((name) => Object.hasOwn(bindings, name)).map((name) => {
        const slot = `child${i}_${name}`;
        realFields.push(`${slot}: (${bindings[name].expression})`);
        fakeFields.push(`${slot}: (${overrides[name].expression})`);
        return {
          start: bindings[name].start - start,
          end: bindings[name].end - start,
          text: angular ? `[${name}]="${id}.value().${slot}"` : `${name}={${id}.${slot}}`,
        };
      });
      return replace(source.slice(start, end), edits);
    }).join("");
    const real = `(${loading.expression}) ? null : { ${realFields.join(", ")} }`;
    const pending = `{ ${fakeFields.join(", ")} }`;
    const text = angular
      ? `<auto-skeleton #${id} [data]="${real}" [placeholder]="${pending}" ${label}>${body}</auto-skeleton>`
      : `<Skeleton data={${real}} placeholder={${pending}} ${label}>{#snippet children(${id})}${body}{/snippet}</Skeleton>`;
    return { start, end, text };
  });
  return replace(source, edits);
}

function angularBindings(node) {
  return Object.fromEntries(node.inputs.map(({ name, sourceSpan, valueSpan }) => [name, {
    start: sourceSpan.start.offset, end: sourceSpan.end.offset, expression: valueSpan.toString(),
  }]));
}

export function transformAngular(source) {
  const { nodes, errors } = parseTemplate(source, "Named.html");
  if (errors?.length) throw new Error(errors.join("\n"));
  const wrappers = nodes.filter((n) => n.name === "auto-skeleton").map((node) => {
    const children = node.children.map((component) => {
      if (!(component instanceof TmplAstElement) || !component.name.includes("-")) {
        throw new Error("Expected direct components");
      }
      return {
        start: component.sourceSpan.start.offset, end: component.sourceSpan.end.offset,
        bindings: angularBindings(component),
      };
    });
    if (node.attributes.some((attr) => attr.name !== "label") || node.outputs.length || node.references.length) {
      throw new Error("Use bound named props and an optional static label");
    }
    return {
      start: node.sourceSpan.start.offset, end: node.sourceSpan.end.offset,
      wrapper: angularBindings(node), children,
      label: node.attributes[0]?.sourceSpan.toString() ?? "",
    };
  });
  return rewrite(source, wrappers, true);
}

export function transformSvelte(source) {
  const { fragment } = parse(source, { modern: true });
  function bindings(node, wrapper = false) {
    const result = Object.create(null);
    for (const attr of node.attributes) {
      if (attr.type !== "Attribute") throw new Error("Use explicit named props");
      if (wrapper && attr.name === "label") continue;
      if (attr.value.type !== "ExpressionTag") {
        if (wrapper) throw new Error("Use expressions for named props");
        continue;
      }
      const { start, end } = attr.value.expression;
      result[attr.name] = { start: attr.start, end: attr.end, expression: source.slice(start, end) };
    }
    return result;
  }
  const wrappers = fragment.nodes.filter((n) => n.name === "Skeleton").map((node) => {
    const children = node.fragment.nodes.filter((n) => n.type !== "Text" || n.data.trim());
    if (children.some((child) => child.type !== "Component")) throw new Error("Expected direct components");
    const label = node.attributes.find((a) => a.name === "label");
    return {
      start: node.start, end: node.end, wrapper: bindings(node, true),
      children: children.map((child) => ({ start: child.start, end: child.end, bindings: bindings(child) })),
      label: label ? source.slice(label.start, label.end) : "",
    };
  });
  return rewrite(source, wrappers, false);
}
