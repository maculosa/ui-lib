const DEMO_FETCH_DELAY = 600

/**
 * Simulate an async chart-data request: builds the payload with `factory` and
 * resolves it after `delay` milliseconds.
 */
export function fetchDemoData<T>(factory: () => T, delay = DEMO_FETCH_DELAY): Promise<T> {
  return new Promise(resolve => {
    setTimeout(() => resolve(factory()), delay)
  })
}
