import { createSignal, Show, type Component } from 'solid-js';
import type { Todo } from '../api/todos';

export type TodoEdit = Pick<Todo, 'title' | 'date'>;

type TodoRowProps = {
  todo: Todo;
  isSelected: boolean;
  isBusy: boolean;
  onToggle: () => void;
  onSave: (changes: TodoEdit) => Promise<void>;
};

const TodoRow: Component<TodoRowProps> = (props) => {
  const [draft, setDraft] = createSignal<TodoEdit>();
  const [error, setError] = createSignal('');
  const [isSaving, setIsSaving] = createSignal(false);
  const formId = () => `edit-${props.todo.id}`;
  const errorId = () => `${formId()}-error`;
  let editButton: HTMLButtonElement | undefined;

  const edit = (changes: Partial<TodoEdit>) => {
    setError('');
    setDraft((current) => current && { ...current, ...changes });
  };

  const close = () => {
    setDraft(undefined);
    setError('');
    editButton?.focus();
  };

  const save = async (e: SubmitEvent) => {
    e.preventDefault();
    const { title, date } = draft()!;
    if (!title.trim()) return setError('The title is required.');
    if (!date) return setError('The date is required.');

    setError('');
    setIsSaving(true);
    try {
      await props.onSave({ title: title.trim(), date });
      close();
    } catch {
      setError('Could not save the changes. Try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const cancelOnEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };

  return (
    <tr
      class="border-t border-line transition-colors"
      classList={{ 'bg-sky-50': props.isSelected, 'hover:bg-canvas': !props.isSelected }}
    >
      <td class="py-3 pl-5">
        <input
          type="checkbox"
          class="size-4.5 cursor-pointer accent-brand"
          aria-label={`Select ${props.todo.title}`}
          checked={props.isSelected}
          disabled={props.isBusy}
          onChange={() => props.onToggle()}
        />
      </td>
      <Show
        when={draft()}
        fallback={
          <>
            <th scope="row" class="px-3 py-3 text-left font-normal">
              <span class="block font-semibold" classList={{ 'text-muted line-through': props.todo.done }}>
                {props.todo.title}
              </span>
              <span class="block text-sm text-muted">{props.todo.description}</span>
            </th>
            <td class="px-3 py-3 whitespace-nowrap tabular-nums">{props.todo.date}</td>
          </>
        }
      >
        {(current) => (
          <>
            <th scope="row" class="px-3 py-3 text-left font-normal">
              <input
                ref={(el) => queueMicrotask(() => el.focus())}
                form={formId()}
                type="text"
                aria-label="Title"
                aria-invalid={error() ? 'true' : undefined}
                aria-describedby={error() ? errorId() : undefined}
                class="field aria-invalid:border-danger"
                value={current().title}
                onInput={(e) => edit({ title: e.currentTarget.value })}
                onKeyDown={cancelOnEscape}
              />
              <Show when={error()}>
                <span id={errorId()} role="alert" class="mt-1 block text-sm font-medium text-danger">
                  {error()}
                </span>
              </Show>
            </th>
            <td class="px-3 py-3">
              <input
                form={formId()}
                type="date"
                aria-label="Due date"
                class="field"
                value={current().date}
                onInput={(e) => edit({ date: e.currentTarget.value })}
                onKeyDown={cancelOnEscape}
              />
            </td>
          </>
        )}
      </Show>
      <td class="px-3 py-3">
        <span
          class="badge"
          classList={{
            'bg-success-soft text-success': props.todo.done,
            'bg-accent/30 text-navy': !props.todo.done,
          }}
        >
          {props.todo.done ? 'Done' : 'To do'}
        </span>
      </td>
      <td class="py-3 pr-5 pl-3 text-right">
        <Show
          when={draft()}
          fallback={
            <button
              ref={editButton}
              type="button"
              class="btn btn-small text-brand hover:bg-slate-200"
              aria-label={`Edit ${props.todo.title}`}
              onClick={() => setDraft({ title: props.todo.title, date: props.todo.date })}
            >
              Edit
            </button>
          }
        >
          <form id={formId()} noValidate onSubmit={save} class="flex justify-end gap-1">
            <button type="submit" class="btn btn-primary btn-small" disabled={isSaving()}>
              Save
            </button>
            <button type="button" class="btn btn-small hover:bg-slate-200" onClick={close}>
              Cancel
            </button>
          </form>
        </Show>
      </td>
    </tr>
  );
};

export default TodoRow;
