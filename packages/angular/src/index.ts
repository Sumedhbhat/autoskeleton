import { Component, ElementRef, afterRenderEffect, computed, input, viewChild } from "@angular/core";
import { mountSkeleton, resolveSkeleton, type SkeletonOptions } from "@autoskeleton/core";

export { fake, version, autoskeletonCss } from "@autoskeleton/core";
export type { SkeletonProps } from "@autoskeleton/core";

@Component({
  selector: "auto-skeleton",
  standalone: true,
  host: { "data-autoskeleton-host": "", style: "display: contents" },
  template: `
    <div #content data-autoskeleton style="display: contents"
      [style.visibility]="busy() ? 'hidden' : null"
      [attr.aria-busy]="busy() || null"
      [attr.aria-hidden]="busy() || null"
      [attr.inert]="busy() ? '' : null">
      <ng-content />
    </div>
    @if (busy()) {
      <span #layer data-autoskeleton-layer aria-hidden="true"></span>
    }
    @if (label()) {
      <span role="status" data-autoskeleton-sr>{{ busy() ? label() : '' }}</span>
    }
  `,
})
export class Skeleton<T> {
  readonly data = input<T | null>();
  readonly placeholder = input.required<T>();
  readonly loading = input<boolean>();
  readonly label = input<string>();
  readonly animation = input<SkeletonOptions["animation"]>();
  readonly injectStyles = input(true);
  readonly nonce = input<string>();

  private readonly state = computed(() => resolveSkeleton({
    data: this.data(), placeholder: this.placeholder(), loading: this.loading(),
  }));
  readonly value = computed(() => this.state().value);
  readonly busy = computed(() => this.state().loading);

  private readonly content = viewChild.required<ElementRef<HTMLElement>>("content");
  private readonly layer = viewChild<ElementRef<HTMLElement>>("layer");

  constructor() {
    afterRenderEffect((cleanup) => {
      const layer = this.layer();
      if (layer) {
        cleanup(mountSkeleton(this.content().nativeElement, layer.nativeElement, {
          animation: this.animation(), injectStyles: this.injectStyles(), nonce: this.nonce(),
        }));
      }
    });
  }
}
