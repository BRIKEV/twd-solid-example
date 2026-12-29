import { createSignal, Show, type Component } from 'solid-js';

type BulkActionsProps = {
  count: number;
  isBusy: boolean;
  canComplete: boolean;
  onComplete: () => void;
  onDelete: () => void;
  onClear: () => void;
};

const BulkActions: Component<BulkActionsProps> = (props) => {
  const [isConfirming, setIsConfirming] = createSignal(false);
  // With an empty selection there is nothing left to confirm.
  const confirming = () => isConfirming() && props.count > 0;
  let deleteButton: HTMLButtonElement | undefined;

  const cancel = () => {
    setIsConfirming(false);
    deleteButton?.focus();
  };

  return (
    <section
      aria-label="Bulk actions"
      class="mb-4 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl px-5 py-3 transition-colors"
      classList={{ 'bg-navy text-white': props.count > 0, 'bg-slate-200/70 text-muted': props.count === 0 }}
    >
      <Show when={props.count > 0} fallback={<p>Select todos to complete or delete them together.</p>}>
        <p class="mr-auto font-semibold">
          {confirming() ? `Delete ${props.count} selected?` : `${props.count} selected`}
        </p>
        <Show
          when={confirming()}
          fallback={
            <>
              <button
                type="button"
                class="btn btn-bright btn-small"
                disabled={props.isBusy || !props.canComplete}
                onClick={() => props.onComplete()}
              >
                Mark as done
              </button>
              <button
                ref={deleteButton}
                type="button"
                class="btn btn-danger btn-small"
                disabled={props.isBusy}
                onClick={() => setIsConfirming(true)}
              >
                Delete selected
              </button>
              <button type="button" class="btn btn-ghost btn-small" disabled={props.isBusy} onClick={() => props.onClear()}>
                Clear
              </button>
            </>
          }
        >
          <button
            ref={(el) => queueMicrotask(() => el.focus())}
            type="button"
            class="btn btn-danger btn-small"
            onClick={() => {
              setIsConfirming(false);
              props.onDelete();
            }}
          >
            Yes, delete
          </button>
          <button type="button" class="btn btn-ghost btn-small" onClick={cancel}>
            Cancel
          </button>
        </Show>
      </Show>
    </section>
  );
};

export default BulkActions;
