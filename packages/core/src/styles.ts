/**
 * All styling lives in one stylesheet, injected once on the client (or
 * shipped as `@autoskeleton/core/styles.css` for SSR / strict CSP setups).
 *
 * Theme with CSS variables on any ancestor:
 *   --autoskeleton-color       bone color
 *   --autoskeleton-highlight   shimmer highlight
 *   --autoskeleton-radius      block radius fallback
 *   --autoskeleton-text-radius text bar radius
 *   --autoskeleton-duration    animation duration
 *
 * The default highlight follows the inherited `color-scheme` (light-dark()),
 * so an app's own theme toggle wins over the OS preference. Browsers without
 * light-dark() fall back to prefers-color-scheme.
 */
const BONE = "var(--autoskeleton-color,rgba(128,128,128,.18))";
const PENDING = "[data-autoskeleton][aria-busy=true]:not([data-measured])";
const MEDIA = "img,svg,video,canvas,iframe,input,textarea,select,button,progress,meter,[role=img]";
/**
 * Before hydration nothing is measured, so CSS stands in for the measured
 * skeleton: a box holding only text and inline formatting (avatar with
 * initials, chip, badge, link button, line of text) becomes one bone-coloured
 * block with its own radius, like the measured skeleton's blocks; its
 * descendants lose their chrome so no pill shows inside it. Boxes with block
 * children (cards) keep their background and border as surfaces.
 */
const LEAF_BOX =
  ":is(div,p,h1,h2,h3,h4,h5,h6,span,a,label,small,strong,b,i,em,mark,code,abbr,time,kbd,figcaption,blockquote,dt,dd)" +
  ":not(:has(:not(span,a,b,i,em,strong,small,mark,code,abbr,time,kbd,sub,sup,s,u,q,br,wbr,svg,svg *)))";

export const autoskeletonCss = `
[data-autoskeleton],[data-autoskeleton-host]{display:contents}
[data-autoskeleton][aria-busy="true"]{visibility:hidden}
${PENDING}{color:transparent!important}
${PENDING} *{color:transparent!important;text-decoration-color:transparent!important;visibility:visible!important}
${PENDING} :where(${MEDIA}){background:${BONE}!important;border-color:transparent!important;box-shadow:none!important;object-position:-99999px 0;fill:transparent;stroke:transparent}
${PENDING} :where(iframe,canvas,object,embed,video){visibility:hidden!important}
${PENDING} :where(${LEAF_BOX}){background:${BONE}!important;border-color:transparent!important;box-shadow:none!important}
:where(${PENDING} ${LEAF_BOX}){border-radius:var(--autoskeleton-text-radius,4px)}
${PENDING} :where(${MEDIA},${LEAF_BOX}) *{background:transparent!important;border-color:transparent!important;box-shadow:none!important}
[data-autoskeleton][aria-busy="true"][data-measured] *{visibility:hidden!important}
[data-autoskeleton][aria-busy="true"][data-measured] [data-skeleton="keep"],
[data-autoskeleton][aria-busy="true"][data-measured] [data-skeleton="keep"] *{visibility:visible!important}
[data-autoskeleton-layer]{display:block;position:absolute;box-sizing:border-box;width:1px;height:1px;margin:-1px 0 0 -1px;padding:0;border:0;overflow:visible;visibility:visible;pointer-events:none;z-index:var(--autoskeleton-z,1)}
/* Preserve a nested layer's origin while its parent is busy. */
[data-autoskeleton][aria-busy="true"] [data-autoskeleton-layer]{visibility:hidden!important}
[data-autoskeleton-layer] [data-bone]{display:block;position:absolute;box-sizing:border-box;overflow:hidden;background:var(--autoskeleton-color,rgba(128,128,128,.18));border-radius:var(--autoskeleton-radius,4px)}
[data-autoskeleton-layer] [data-bone="text"]{border-radius:var(--autoskeleton-text-radius,4px)}
[data-autoskeleton-layer] [data-bone="surface"]{background:transparent;overflow:visible}
[data-autoskeleton-layer] [data-bone]:not([data-bone="surface"])::after{content:"";position:absolute;top:0;bottom:0;left:calc(var(--sk-x,0px) * -1);width:var(--sk-w,100vw);min-width:200px;background:linear-gradient(90deg,transparent 0,transparent 35%,var(--autoskeleton-highlight,var(--sk-hl)) 50%,transparent 65%,transparent 100%);transform:translateX(-100%);animation:autoskeleton-shimmer var(--autoskeleton-duration,1.6s) ease-in-out infinite}
[data-autoskeleton-layer][data-animation="pulse"] [data-bone]:not([data-bone="surface"])::after{content:none}
[data-autoskeleton-layer][data-animation="pulse"] [data-bone]:not([data-bone="surface"]){animation:autoskeleton-pulse var(--autoskeleton-duration,1.6s) ease-in-out infinite}
[data-autoskeleton-layer][data-animation="none"] [data-bone]::after{content:none}
img[data-autoskeleton-image]{background-color:${BONE}!important}
[data-autoskeleton-sr]{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
@keyframes autoskeleton-shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
@keyframes autoskeleton-pulse{0%,100%{opacity:1}50%{opacity:.45}}
[data-autoskeleton-layer]{--sk-hl:rgba(255,255,255,.45)}
@media (prefers-color-scheme:dark){[data-autoskeleton-layer]{--sk-hl:rgba(255,255,255,.07)}}
@supports (color:light-dark(#000,#fff)){[data-autoskeleton-layer]{--sk-hl:light-dark(rgba(255,255,255,.45),rgba(255,255,255,.07))}}
@media (prefers-reduced-motion:reduce){[data-autoskeleton-layer] [data-bone]::after{content:none!important}[data-autoskeleton-layer] [data-bone]{animation:none!important}}
`.trim();

const STYLE_ID = "autoskeleton-styles";

export function injectStyles(nonce?: string): void {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  if (nonce) el.nonce = nonce;
  el.textContent = autoskeletonCss;
  // Prepend so user styles (and CSS variables) win on equal specificity.
  document.head.insertBefore(el, document.head.firstChild);
}
