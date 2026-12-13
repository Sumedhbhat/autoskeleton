import { cloneVNode, defineComponent, h } from "vue";
import { Skeleton as MeasuredSkeleton } from "@autoskeleton/vue";
import { matchProps } from "../named/props";

export const Skeleton = defineComponent({
  inheritAttrs: false,
  props: { loading: Boolean, label: String },
  setup(props, { attrs, slots }) {
    return () => {
      const children = slots.default?.() ?? [];
      if (children.some(({ type }) => typeof type !== "object" && typeof type !== "function")) {
        throw new Error("Expected direct components");
      }
      const names = matchProps(attrs, children.map((child) => child.props ?? {}));
      const content = props.loading ? children.map((child) => {
        const keys = names.filter((name) => child.props && Object.hasOwn(child.props, name));
        return cloneVNode(child, Object.fromEntries(keys.map((name) => [name, attrs[name]])));
      }) : children;

      return h(MeasuredSkeleton, {
        data: props.loading ? null : children, placeholder: content, label: props.label,
      }, { default: () => content });
    };
  },
});
