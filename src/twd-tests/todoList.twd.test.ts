import { twd, expect, userEvent, screenDom } from "twd-js";
import { describe, it, beforeEach } from "twd-js/runner";
import todoListMock from "./mocks/todoList.json";

const mockTodoList = (response: typeof todoListMock) =>
  twd.mockRequest("getTodoList", {
    method: "GET",
    url: "/api/todos",
    response,
    status: 200,
  });

describe("Todo List Page", () => {
  beforeEach(() => {
    twd.clearRequestMockRules();
  });

  it("should display the todo list", async () => {
    await mockTodoList(todoListMock);
    await twd.visit("/todos");
    await twd.waitForRequest("getTodoList");

    for (const todo of todoListMock) {
      twd.should(await screenDom.findByRole("heading", { name: todo.title }), "be.visible");
      twd.should(await screenDom.findByText(todo.description), "be.visible");
      twd.should(await screenDom.findByText(`Date: ${todo.date}`), "be.visible");
    }
  });

  it("should create a todo", async () => {
    const created = { ...todoListMock[0], description: "Write the first test" };
    await mockTodoList([]);
    await twd.mockRequest("createTodo", {
      method: "POST",
      url: "/api/todos",
      response: created,
      status: 200,
    });
    await twd.visit("/todos");
    await screenDom.findByText("No todos yet. Create the first one!");

    // The page loads the list again after creating, so this is what it will get.
    await mockTodoList([created]);

    const titleInput = await screenDom.findByLabelText("Title");
    await userEvent.type(titleInput, "Learn TWD");
    await userEvent.type(await screenDom.findByLabelText("Description"), "Write the first test");
    await userEvent.type(await screenDom.findByLabelText("Date"), "2024-12-20");
    await userEvent.click(await screenDom.findByRole("button", { name: "Create Todo" }));

    const rule = await twd.waitForRequest("createTodo");
    expect(rule.request).to.deep.equal({
      title: "Learn TWD",
      description: "Write the first test",
      date: "2024-12-20",
    });

    await screenDom.findByRole("heading", { name: "Learn TWD" });
    twd.should(titleInput, "have.value", "");
  });

  it("should delete a todo", async () => {
    await mockTodoList(todoListMock);
    await twd.mockRequest("deleteTodo", {
      method: "DELETE",
      url: "/api/todos/1",
      response: null,
      status: 204,
    });
    await twd.visit("/todos");
    const deleteButton = await screenDom.findByRole("button", { name: "Delete Learn TWD" });

    await mockTodoList([todoListMock[1]]);
    await userEvent.click(deleteButton);
    await twd.waitForRequest("deleteTodo");

    await twd.waitFor(() => {
      expect(screenDom.queryByRole("heading", { name: "Learn TWD" })).to.equal(null);
    });
    await screenDom.findByRole("heading", { name: "Build Todo App" });
  });

  it("should keep the todo and explain when the delete fails", async () => {
    await mockTodoList(todoListMock);
    await twd.mockRequest("deleteTodo", {
      method: "DELETE",
      url: "/api/todos/1",
      response: null,
      status: 500,
    });
    await twd.visit("/todos");
    await userEvent.click(await screenDom.findByRole("button", { name: "Delete Learn TWD" }));

    const alert = await screenDom.findByRole("alert");
    twd.should(alert, "have.text", 'Could not delete "Learn TWD". Try again.');
    await screenDom.findByRole("heading", { name: "Learn TWD" });
  });

  it("should explain when the todos cannot be loaded", async () => {
    await twd.mockRequest("getTodoList", {
      method: "GET",
      url: "/api/todos",
      response: null,
      status: 500,
    });
    await twd.visit("/todos");

    const alert = await screenDom.findByRole("alert");
    twd.should(alert, "have.text", "Could not load the todos.");
    expect(screenDom.queryByText("No todos yet. Create the first one!")).to.equal(null);
  });
});
