import { Component } from 'solid-js';
import { A } from '@solidjs/router';

const NotFound: Component = () => {
  return (
    <div class="mx-auto max-w-md space-y-5 py-16 text-center">
      <h1 class="text-9xl font-bold text-brand">404</h1>
      <h2 class="text-3xl font-semibold">Page Not Found</h2>
      <p class="text-lg text-muted">Sorry, the page you are looking for doesn't exist or has been moved.</p>
      <A href="/" class="btn btn-primary">
        Go Back Home
      </A>
    </div>
  );
};

export default NotFound;
