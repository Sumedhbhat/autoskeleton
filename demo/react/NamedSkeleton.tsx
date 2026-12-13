import { Children, Fragment, cloneElement, isValidElement, type ReactNode } from "react";
import { Skeleton as MeasuredSkeleton } from "@autoskeleton/react";
import { matchProps } from "../named/props";

type Props = {
  loading: boolean;
  label?: string;
  children: ReactNode;
  [prop: string]: unknown;
};

export function Skeleton({ loading, label, children, ...overrides }: Props) {
  const components = Children.toArray(children).map((child) => {
    if (!isValidElement<Record<string, unknown>>(child) || child.type === Fragment || typeof child.type === "string") {
      throw new Error("Expected direct components");
    }
    return child;
  });
  const names = matchProps(overrides, components.map((child) => child.props));
  const pending = loading ? components.map((child) => {
    const keys = names.filter((name) => Object.hasOwn(child.props, name));
    return cloneElement(child, Object.fromEntries(keys.map((name) => [name, overrides[name]])));
  }) : components;

  return (
    <MeasuredSkeleton data={loading ? null : components} label={label} placeholder={pending}>
      {(elements) => elements}
    </MeasuredSkeleton>
  );
}
