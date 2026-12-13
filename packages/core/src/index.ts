export { fake } from "./placeholder";
export { measureBones } from "./measure";
export type { Bone, BoneKind, BoneLayout, MeasureOptions } from "./measure";
export { autoskeletonCss } from "./styles";
export { version } from "./version";
export { mountSkeleton } from "./mount";

export interface SkeletonOptions {
  animation?: "shimmer" | "pulse" | "none";
  label?: string;
  injectStyles?: boolean;
  nonce?: string;
}

export interface SkeletonProps<T> extends SkeletonOptions {
  data?: T | null;
  placeholder: T;
  loading?: boolean;
}

/** Nullish data always stays masked. A refresh measures the last available value. */
export function resolveSkeleton<T>({ data, placeholder, loading }: SkeletonProps<T>) {
  return { value: data ?? placeholder, loading: data == null || loading === true };
}
