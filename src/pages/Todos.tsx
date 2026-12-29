import { Component, createSignal, For, onMount, Show } from 'solid-js';
import { fetchTodos, createTodo, deleteTodo, type Todo } from '../api/todos';

const emptyTodo = { title: '', description: '', date: '' };

const Todos: Component = () => {
  const [todos, setTodos] = createSignal<Todo[]>([]);
  const [isLoading, setIsLoading] = createSignal(true);
  const [error, setError] = createSignal('');
  const [newTodo, setNewTodo] = createSignal(emptyTodo);

  onMount(() => loadTodos());

  const loadTodos = async () => {
    setIsLoading(true);
    try {
      setTodos(await fetchTodos());
      setError('');
    } catch {
      setError('Could not load the todos.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTodo = async (e: Event) => {
    e.preventDefault();
    try {
      await createTodo(newTodo());
    } catch {
      setError('Could not create the todo. Try again.');
      return;
    }
    setNewTodo(emptyTodo);
    await loadTodos();
  };

  const handleDeleteTodo = async (todo: Todo) => {
    try {
      await deleteTodo(todo.id);
    } catch {
      setError(`Could not delete "${todo.title}". Try again.`);
      return;
    }
    await loadTodos();
  };

  return (
    <>
      <h1 class="mb-6 text-4xl font-bold">My Todos</h1>

      <Show when={error()}>
        <div role="alert" class="alert mb-6">
          {error()}
        </div>
      </Show>

      <div class="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section class="panel">
          <h2 class="mb-4 text-xl font-semibold">Create a New Todo</h2>
          <form onSubmit={handleCreateTodo} class="space-y-4">
            <div>
              <label for="title" class="mb-1 block text-sm font-medium">
                Title
              </label>
              <input
                id="title"
                type="text"
                required
                value={newTodo().title}
                onInput={(e) => setNewTodo({ ...newTodo(), title: e.currentTarget.value })}
                class="field"
                placeholder="Enter todo title"
              />
            </div>

            <div>
              <label for="description" class="mb-1 block text-sm font-medium">
                Description
              </label>
              <textarea
                id="description"
                required
                value={newTodo().description}
                onInput={(e) => setNewTodo({ ...newTodo(), description: e.currentTarget.value })}
                class="field"
                placeholder="Enter todo description"
                rows="3"
              />
            </div>

            <div>
              <label for="date" class="mb-1 block text-sm font-medium">
                Date
              </label>
              <input
                id="date"
                type="date"
                required
                value={newTodo().date}
                onInput={(e) => setNewTodo({ ...newTodo(), date: e.currentTarget.value })}
                class="field"
              />
            </div>

            <button type="submit" class="btn btn-primary w-full">
              Create Todo
            </button>
          </form>
        </section>

        <section class="space-y-4">
          <h2 class="text-xl font-semibold">Todo Items</h2>

          <Show when={isLoading() && todos().length === 0}>
            <p class="text-muted">Loading todos...</p>
          </Show>

          <Show when={!isLoading() && !error() && todos().length === 0}>
            <p class="panel text-center text-muted">No todos yet. Create the first one!</p>
          </Show>

          <ul class="space-y-4">
            <For each={todos()}>
              {(todo) => (
                <li class="panel transition-shadow hover:shadow-md">
                  <div class="mb-2 flex items-start justify-between gap-4">
                    <h3 class="text-lg font-semibold">{todo.title}</h3>
                    <button
                      type="button"
                      onClick={() => handleDeleteTodo(todo)}
                      aria-label={`Delete ${todo.title}`}
                      class="btn btn-danger btn-small"
                    >
                      Delete
                    </button>
                  </div>
                  <p class="mb-3 text-muted">{todo.description}</p>
                  <p class="text-sm text-muted">Date: {todo.date}</p>
                </li>
              )}
            </For>
          </ul>
        </section>
      </div>
    </>
  );
};

export default Todos;
