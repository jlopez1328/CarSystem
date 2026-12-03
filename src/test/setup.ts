import "@testing-library/jest-dom/vitest";

// PostgreSQL tests run in Node; UI tests use jsdom.
if (typeof window !== "undefined") {
  Object.defineProperty(window, "scrollTo", { writable: true, value: () => {} });
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => {},
    }),
  });
}
