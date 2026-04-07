// Ensure all pending timers/microtasks are flushed before environment teardown
afterEach(() => {
  jest.useRealTimers();
});
