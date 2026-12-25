import { createApp, h } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CustomButton from '~/components/CustomButton.vue'

let unmount = () => {}
afterEach(() => {
  unmount()
  vi.restoreAllMocks()
})

function mountButton(props: { url?: string; target?: string } = {}) {
  const onClick = vi.fn<(event: MouseEvent) => void>()
  const app = createApp({ render: () => h(CustomButton, { icon: 'fa-plus', ...props, onClick }) })
  const root = document.body.appendChild(document.createElement('div'))
  app.mount(root)
  unmount = () => {
    app.unmount()
    root.remove()
  }
  const open = vi.spyOn(window, 'open').mockImplementation(() => null)
  return { button: root.querySelector('button')!, onClick, open }
}

describe('CustomButton', () => {
  it('passes the native click event to the parent once and opens nothing without a url', () => {
    const { button, onClick, open } = mountButton()

    button.click()

    expect(onClick).toHaveBeenCalledTimes(1)
    const [event] = onClick.mock.calls[0]!
    expect(event).toBeInstanceOf(MouseEvent)
    expect(event.target).toBe(button)
    expect(open).not.toHaveBeenCalled()
  })

  it('opens its url in its target and still tells the parent', () => {
    const { button, onClick, open } = mountButton({ url: 'https://checkout.invalid/test', target: '_self' })

    button.click()

    expect(open.mock.calls).toEqual([['https://checkout.invalid/test', '_self']])
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
