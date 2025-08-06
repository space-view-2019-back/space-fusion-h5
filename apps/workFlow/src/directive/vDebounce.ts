import { Directive } from 'vue'

interface HTMLElementPlus extends HTMLElement {
  disabled?: boolean
}
export const debounce: Directive = {
  mounted(el: HTMLElementPlus) {
    el.addEventListener('click', () => {
      if (!el.disabled) {
        el.disabled = true
        setTimeout(() => {
          el.disabled = false
        }, 1000)
      }
    })
  },
}
