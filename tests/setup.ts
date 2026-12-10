import '@testing-library/jest-dom/vitest';

if (typeof window !== 'undefined') {
  if (typeof window.scrollTo !== 'function') {
    window.scrollTo = () => undefined;
  }
  if (typeof window.localStorage === 'undefined') {
    const store = new Map<string, string>();
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
        clear: () => {
          store.clear();
        },
      },
    });
  }
}
