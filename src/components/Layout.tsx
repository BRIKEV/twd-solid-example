import type { RouteSectionProps } from '@solidjs/router';
import { A } from '@solidjs/router';
import { For, type Component } from 'solid-js';

const links = [
  { href: '/', label: 'Home' },
  { href: '/todos', label: 'Todos' },
  { href: '/manage', label: 'Manage' },
];

const Layout: Component<RouteSectionProps> = (props) => (
  <>
    <header class="bg-navy text-white">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <span class="flex items-center gap-2 text-lg font-semibold tracking-tight">
          Solid
          <span class="rounded-md bg-accent px-1.5 py-0.5 font-mono text-xs font-bold text-navy">TWD</span>
        </span>
        <nav aria-label="Main" class="flex gap-1">
          <For each={links}>
            {(link) => (
              <A
                href={link.href}
                end
                class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
                activeClass="bg-white/15 text-white"
                inactiveClass="text-slate-300 hover:text-white"
              >
                {link.label}
              </A>
            )}
          </For>
        </nav>
      </div>
    </header>
    <main class="mx-auto max-w-6xl px-4 py-8">{props.children}</main>
  </>
);

export default Layout;
