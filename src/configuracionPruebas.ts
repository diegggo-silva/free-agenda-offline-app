import 'fake-indexeddb/auto'
import '@testing-library/jest-dom/vitest'

if (!window.matchMedia) {
  window.matchMedia = (consulta: string): MediaQueryList =>
    ({
      matches: false,
      media: consulta,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList
}

if (typeof window.ResizeObserver === 'undefined') {
  class ObservadorRedimension {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  window.ResizeObserver = ObservadorRedimension as unknown as typeof ResizeObserver
}
