import { useEffect, useLayoutEffect, useRef, version as reactVersion, type ReactNode } from "react";
import { mountSkeleton, resolveSkeleton, type SkeletonProps as Props } from "@autoskeleton/core";

export { fake, version, autoskeletonCss } from "@autoskeleton/core";
export type SkeletonProps<T> = Props<T> & {
  children: (value: T, loading: boolean) => ReactNode;
};

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
// React 18 forwards inert as a string attribute. React 19 expects a boolean.
const inert = reactVersion.startsWith("18.") ? ("" as unknown as boolean) : true;

export function Skeleton<T>(props: SkeletonProps<T>) {
  const { children, animation, label, injectStyles, nonce } = props;
  const { value, loading } = resolveSkeleton(props);
  const content = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLSpanElement>(null);

  useBrowserLayoutEffect(() => {
    if (loading) return mountSkeleton(content.current!, layer.current!, { animation, injectStyles, nonce });
  }, [loading, animation, injectStyles, nonce]);

  return (
    <>
      <div ref={content} data-autoskeleton="" aria-busy={loading || undefined}
        aria-hidden={loading || undefined} inert={loading ? inert : undefined}
        style={{ display: "contents", visibility: loading ? "hidden" : undefined }}>
        {children(value, loading)}
      </div>
      {loading && <span ref={layer} data-autoskeleton-layer="" aria-hidden="true" />}
      {label && <span role="status" data-autoskeleton-sr="">{loading ? label : ""}</span>}
    </>
  );
}
