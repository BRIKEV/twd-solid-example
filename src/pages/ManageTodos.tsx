import { createEffect, createMemo, createSignal, For, onMount, Show, type Component } from 'solid-js';
import { createStore } from 'solid-js/store';
import { deleteTodo, fetchTodos, updateTodo, type Todo } from '../api/todos';
import BulkActions from '../components/BulkActions';
import TodoRow, { type TodoEdit } from '../components/TodoRow';

const plural = (count: number) => (count === 1 ? '1 todo' : `${count} todos`);

const ManageTodos: Component = () => {
  // A store, so that a change to one todo updates its row and leaves the others alone.
  const [todos, setTodos] = createStore<Todo[]>([]);
  const [selectedIds, setSelectedIds] = createSignal<string[]>([]);
  const [isLoading, setIsLoading] = createSignal(true);
  const [loadFailed, setLoadFailed] = createSignal(false);
  const [isBusy, setIsBusy] = createSignal(false);
  const [message, setMessage] = createSignal('');
  const [error, setError] = createSignal('');

  const selected = createMemo(() => todos.filter((todo) => selectedIds().includes(todo.id)));
  const doneCount = () => todos.filter((todo) => todo.done).length;
  const allSelected = () => todos.length > 0 && selected().length === todos.length;

  let selectAllBox: HTMLInputElement | undefined;
  const setUpSelectAll = (el: HTMLInputElement) => {
    selectAllBox = el;
    // "indeterminate" is only a DOM property, there is no attribute for it.
    createEffect(() => (el.indeterminate = selected().length > 0 && !allSelected()));
  };

  onMount(() => load());

  const load = async () => {
    setIsLoading(true);
    setLoadFailed(false);
    try {
      setTodos(await fetchTodos());
    } catch {
      setLoadFailed(true);
    } finally {
      setIsLoading(false);
    }
  };

  const toggle = (id: string) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  const saveTodo = async (id: string, changes: TodoEdit) => {
    const updated = await updateTodo(id, changes);
    setTodos((todo) => todo.id === id, updated);
  };

  /** The API has no bulk endpoint: one request per todo, and the ones that fail stay selected. */
  const runOnEach = async (targets: Todo[], action: (todo: Todo) => Promise<void>, verb: string) => {
    setIsBusy(true);
    setMessage('');
    setError('');
    const results = await Promise.allSettled(targets.map(action));
    const failedIds = targets.filter((_, i) => results[i].status === 'rejected').map((todo) => todo.id);
    const succeeded = targets.length - failedIds.length;

    setSelectedIds(failedIds);
    if (succeeded > 0) setMessage(`${plural(succeeded)} ${verb}.`);
    if (failedIds.length > 0) {
      setError(`${plural(failedIds.length)} could not be ${verb}. Still selected, so you can try again.`);
    }
    setIsBusy(false);
    // The button that was clicked may be gone, so keep the keyboard focus next to the table.
    selectAllBox?.focus();
  };

  const completeSelected = () =>
    runOnEach(
      selected().filter((todo) => !todo.done),
      async ({ id }) => {
        const updated = await updateTodo(id, { done: true });
        setTodos((todo) => todo.id === id, updated);
      },
      'completed',
    );

  const deleteSelected = () =>
    runOnEach(
      selected(),
      async ({ id }) => {
        await deleteTodo(id);
        setTodos((list) => list.filter((todo) => todo.id !== id));
      },
      'deleted',
    );

  return (
    <>
      <div class="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h1 class="text-4xl font-bold">Manage Todos</h1>
        <Show when={todos.length > 0}>
          <p class="text-muted">
            {doneCount()} of {todos.length} done
          </p>
        </Show>
      </div>

      <Show when={isLoading()}>
        <p class="text-muted">Loading todos...</p>
      </Show>

      <Show when={loadFailed()}>
        <div role="alert" class="alert flex flex-wrap items-center justify-between gap-3">
          Could not load the todos.
          <button type="button" class="btn btn-danger btn-small" onClick={load}>
            Try again
          </button>
        </div>
      </Show>

      <Show when={todos.length > 0}>
        <BulkActions
          count={selected().length}
          isBusy={isBusy()}
          canComplete={selected().some((todo) => !todo.done)}
          onComplete={completeSelected}
          onDelete={deleteSelected}
          onClear={() => setSelectedIds([])}
        />
        <div class="overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
          <table class="w-full min-w-3xl table-fixed">
            <caption class="sr-only">Todos</caption>
            <thead class="text-left text-sm text-muted">
              <tr>
                <th scope="col" class="w-12 py-3 pl-5">
                  <input
                    type="checkbox"
                    class="size-4.5 cursor-pointer accent-brand"
                    aria-label="Select all todos"
                    checked={allSelected()}
                    ref={setUpSelectAll}
                    disabled={isBusy()}
                    onChange={(e) => setSelectedIds(e.currentTarget.checked ? todos.map((todo) => todo.id) : [])}
                  />
                </th>
                <th scope="col" class="px-3 py-3 font-medium">
                  Todo
                </th>
                <th scope="col" class="w-44 px-3 py-3 font-medium">
                  Due date
                </th>
                <th scope="col" class="w-24 px-3 py-3 font-medium">
                  Status
                </th>
                <th scope="col" class="w-44 py-3 pr-5 pl-3">
                  <span class="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <For each={todos}>
                {(todo) => (
                  <TodoRow
                    todo={todo}
                    isSelected={selectedIds().includes(todo.id)}
                    isBusy={isBusy()}
                    onToggle={() => toggle(todo.id)}
                    onSave={(changes) => saveTodo(todo.id, changes)}
                  />
                )}
              </For>
            </tbody>
          </table>
        </div>
      </Show>

      <Show when={!isLoading() && !loadFailed() && todos.length === 0}>
        <p class="panel text-center text-muted">There are no todos to manage.</p>
      </Show>

      <div class="mt-4 space-y-3">
        <p role="status" class="font-medium text-success">
          {message()}
        </p>
        <Show when={error()}>
          <p role="alert" class="alert">
            {error()}
          </p>
        </Show>
      </div>
    </>
  );
};

export default ManageTodos;
