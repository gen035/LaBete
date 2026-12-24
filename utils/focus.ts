// Focus handling for overlays, where the control that opened one gets focus back.

export function focusWithRing(element: HTMLElement, ring: boolean) {
  // WebKit keeps the earlier ring state unless the element is blurred first.
  element.blur()
  const options = { focusVisible: ring, preventScroll: true }
  element.focus(options)
}

// WebKit does not focus a tapped or clicked button, which leaves nothing to return focus
// to. A click without a pointer (detail 0) comes from the keyboard.
export function focusClicked(event: MouseEvent) {
  focusWithRing(event.currentTarget as HTMLElement, event.detail === 0) // the listener is on the control
}
