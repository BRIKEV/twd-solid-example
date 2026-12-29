import { Component, createSignal } from 'solid-js';

const HelloWorld: Component = () => {
  const [count, setCount] = createSignal(0);

  const increment = () => {
    setCount(count() + 1);
  };

  return (
    <section class="@container relative overflow-hidden rounded-3xl bg-linear-160 from-brand-soft via-brand to-navy px-6 py-16 text-white sm:px-12 sm:py-24">
      <GraphBackdrop />
      <div class="relative max-w-xl space-y-6">
        <h1 class="text-5xl leading-none font-bold sm:text-7xl" data-testid="welcome-title">
          Welcome to TWD
        </h1>
        <p class="text-lg text-sky-100">
          Test While Developing: tests that run in your browser, next to this Solid app.
        </p>
        <p class="text-sky-100">
          Get started by reading the{' '}
          <a href="https://twd.dev/" target="_blank" rel="noopener noreferrer" class="font-medium text-white underline">
            documentation
          </a>
          .
        </p>
        <div class="space-y-3 pt-4">
          <button type="button" onClick={increment} class="btn btn-bright min-w-48" data-testid="counter-button">
            Count is {count()}
          </button>
          <p class="text-sm text-sky-100">Click the button: only its number changes in the DOM.</p>
        </div>
      </div>
    </section>
  );
};

/** Nodes and edges, as a nod to Solid's graph of signals. */
const GraphBackdrop: Component = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 400 400"
    class="absolute top-1/2 -right-24 h-[130%] -translate-y-1/2 opacity-20 @5xl:-right-4 @5xl:opacity-90"
  >
    <g fill="none" stroke="#7cc7f7" stroke-width="1.5">
      <path d="M200 90 296 145V255L200 310 104 255V145ZM200 90V200M104 145 200 200 296 145M200 200V310" />
      <path d="M296 145 352 112M296 255 352 288M104 255 48 288" opacity=".6" />
    </g>
    <g fill="#fff">
      <circle cx="200" cy="90" r="6" />
      <circle cx="104" cy="145" r="6" />
      <circle cx="104" cy="255" r="6" />
      <circle cx="296" cy="255" r="6" />
      <circle cx="200" cy="310" r="6" />
    </g>
    <g fill="#0aa0ef">
      <circle cx="352" cy="112" r="9" />
      <circle cx="352" cy="288" r="7" />
      <circle cx="48" cy="288" r="7" />
      <circle cx="296" cy="145" r="8" />
    </g>
    <circle cx="200" cy="200" r="10" fill="#ffd400" />
  </svg>
);

export default HelloWorld;
