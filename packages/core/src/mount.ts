import type { SkeletonOptions } from "./index";
import { measureBones, type Bone, type BoneLayout, type Rect } from "./measure";
import { injectStyles } from "./styles";

// The new src can still be fetching when the framework removes the layer.
// Keep the image's own box filled independently, without delaying any other
// content or interfering with lazy loading. Ignore stale completions on retry.
const BUSY = '[data-autoskeleton][aria-busy="true"]';
const pendingImages = new WeakMap<HTMLImageElement, AbortController>();

function coverPendingImages(content: HTMLElement) {
  for (const image of content.querySelectorAll("img")) {
    // A loaded nested wrapper has no cleanup of its own. The last busy
    // ancestor to resolve covers the image, regardless of nesting depth.
    if (image.complete || image.closest(BUSY)) continue;
    pendingImages.get(image)?.abort();
    const controller = new AbortController();
    pendingImages.set(image, controller);
    image.setAttribute("data-autoskeleton-image", "");
    const clear = () => {
      if (controller.signal.aborted) return;
      controller.abort();
      pendingImages.delete(image);
      image.removeAttribute("data-autoskeleton-image");
    };
    image.addEventListener("load", () => image.decode().then(clear, clear), { signal: controller.signal });
    image.addEventListener("error", clear, { signal: controller.signal });
  }
}

function ancestorClip(wrapper: Element, layer: HTMLElement): Rect | null {
  const stop = layer.offsetParent;
  let clip: Rect | null = null;
  let el = wrapper.parentElement;
  while (el && el !== stop && el !== document.body) {
    const cs = getComputedStyle(el);
    if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
      const r = el.getBoundingClientRect();
      clip = clip
        ? {
            left: Math.max(clip.left, r.left),
            top: Math.max(clip.top, r.top),
            right: Math.min(clip.right, r.right),
            bottom: Math.min(clip.bottom, r.bottom),
          }
        : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    }
    el = el.parentElement;
  }
  return clip;
}

function paint(bone: Bone, layout: BoneLayout) {
  const span = document.createElement("span");
  span.dataset.bone = bone.kind;
  const style = span.style;
  style.left = bone.x + "px";
  style.top = bone.y + "px";
  style.width = bone.w + "px";
  style.height = bone.h + "px";
  style.setProperty("--sk-x", bone.x - layout.left + "px");
  if (bone.r) style.borderRadius = bone.r;
  if (bone.bg) style.backgroundColor = bone.bg;
  if (bone.shadow) style.boxShadow = bone.shadow;
  if (bone.border) {
    const [top, right, bottom, left] = bone.border.split("|");
    if (right) {
      style.borderTop = top!;
      style.borderRight = right;
      style.borderBottom = bottom!;
      style.borderLeft = left!;
    } else {
      style.border = bone.border;
    }
  }
  return span;
}

/**
 * Adapters render [data-autoskeleton] and, only while busy, its next sibling
 * [data-autoskeleton-layer]. Keep the optional status outside both. The layer
 * must retain its 1px box even inside another busy wrapper (see styles.ts).
 *
 * Mount after rendering busy content, before paint. Return this cleanup on
 * re-render or unmount. Commit the new aria-busy and image src in the same
 * update so the cleanup microtask sees the final state before the next paint.
 */
export function mountSkeleton(content: HTMLElement, layer: HTMLElement, options: SkeletonOptions = {}) {
  for (const image of content.querySelectorAll<HTMLImageElement>("img[data-autoskeleton-image]")) {
    if (image.closest(BUSY) !== content) continue;
    pendingImages.get(image)?.abort();
    pendingImages.delete(image);
    image.removeAttribute("data-autoskeleton-image");
  }
  if (options.injectStyles !== false) injectStyles(options.nonce);
  content.setAttribute("data-measured", "");
  layer.dataset.animation = options.animation ?? "shimmer";
  let trackScroll = false;
  let frame = 0;
  let last = "";

  function draw() {
    frame = 0;
    const clip = ancestorClip(content, layer);
    // Keep one viewport of overscan so fast scrolling rarely reveals an empty row.
    const margin = window.innerHeight;
    // A one-CSS-pixel layer gives us the effective ancestor scale in
    // viewport pixels, even when several ancestors are scaled.
    const origin = layer.getBoundingClientRect();
    const layout = measureBones(content.childNodes, origin, {
      scaleX: origin.width || 1,
      scaleY: origin.height || 1,
      clip,
      cull: { left: -margin, top: -margin, right: window.innerWidth + margin, bottom: margin * 2 },
    });
    trackScroll = !!clip || !!layout.culled;
    const key = JSON.stringify(layout);
    if (last === key) return;
    last = key;
    layer.style.setProperty("--sk-w", layout.width + "px");
    layer.replaceChildren(...layout.bones.map((bone) => paint(bone, layout)));
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  // A display:contents wrapper has no observable box. Watch its children
  // and the nearest ancestor with a layout box, including after replacement.
  const resize = new ResizeObserver(schedule);
  function observeBoxes() {
    resize.disconnect();
    let parent = content.parentElement;
    while (parent && getComputedStyle(parent).display === "contents") parent = parent.parentElement;
    if (parent) resize.observe(parent);
    for (const child of content.children) resize.observe(child);
  }
  const mutations = new MutationObserver((records) => {
    if (records.some((r) => r.type === "childList" && r.target === content)) observeBoxes();
    schedule();
  });
  observeBoxes();
  mutations.observe(content, { childList: true, subtree: true, characterData: true, attributes: true });
  const listeners = new AbortController();
  const { signal } = listeners;
  window.addEventListener("resize", schedule, { signal });
  window.addEventListener("scroll", (event) => {
    if (trackScroll || (event.target instanceof Node && content.contains(event.target))) schedule();
  }, { capture: true, passive: true, signal });
  for (const event of ["load", "transitionend", "animationend"]) {
    content.addEventListener(event, schedule, { capture: true, signal });
  }
  document.fonts?.addEventListener("loadingdone", schedule, { signal });
  draw();

  return () => {
    mutations.disconnect();
    resize.disconnect();
    listeners.abort();
    if (frame) cancelAnimationFrame(frame);
    layer.replaceChildren();
    content.removeAttribute("data-measured");
    // React can run cleanup before writing the real props. Check after the
    // framework commit, still before paint. Skip unmounts and repeat mounts.
    queueMicrotask(() => {
      if (content.isConnected && !content.hasAttribute("aria-busy") && !content.hasAttribute("data-measured")) {
        coverPendingImages(content);
      }
    });
  };
}
