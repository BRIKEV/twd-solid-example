import { twd, expect, userEvent, screenDom } from "twd-js";
import { describe, it, beforeEach } from "twd-js/runner";
import releaseTodos from "./mocks/releaseTodos.json";

const [, changelog, checkout, email] = releaseTodos;
type ReleaseTodo = typeof changelog;

const mockUpdate = (alias: string, todo: ReleaseTodo, changes: Partial<ReleaseTodo>) =>
  twd.mockRequest(alias, {
    method: "PATCH",
    url: `/api/todos/${todo.id}`,
    response: { ...todo, ...changes },
    status: 200,
  });

/** Marks two todos as done. The API accepts the first one and fails on the second. */
const completeWithOneFailure = async () => {
  await mockUpdate("completeChangelog", changelog, { done: true });
  await twd.mockRequest("completeCheckout", {
    method: "PATCH",
    url: `/api/todos/${checkout.id}`,
    response: null,
    status: 500,
  });
  await twd.visit("/manage");
  await userEvent.click(await screenDom.findByRole("checkbox", { name: "Select Update the changelog" }));
  await userEvent.click(await screenDom.findByRole("checkbox", { name: "Select Test the checkout" }));
  await userEvent.click(await screenDom.findByRole("button", { name: "Mark as done" }));
  await twd.waitForRequests(["completeChangelog", "completeCheckout"]);
};

describe("Manage Todos Page", () => {
  beforeEach(async () => {
    twd.clearRequestMockRules();
    await twd.mockRequest("getTodoList", {
      method: "GET",
      url: "/api/todos",
      response: releaseTodos,
      status: 200,
    });
  });

  it("should mark the selected todos as done", async () => {
    await mockUpdate("completeChangelog", changelog, { done: true });
    await mockUpdate("completeEmail", email, { done: true });
    await twd.visit("/manage");
    await screenDom.findByText("1 of 4 done");
    const changelogRow = await screenDom.findByRole("row", { name: /Update the changelog/ });

    await userEvent.click(await screenDom.findByRole("checkbox", { name: "Select Update the changelog" }));
    await userEvent.click(await screenDom.findByRole("checkbox", { name: "Select Email the beta users" }));
    await screenDom.findByText("2 selected");
    const selectAll = (await screenDom.findByRole("checkbox", { name: "Select all todos" })) as HTMLInputElement;
    expect(selectAll.indeterminate).to.equal(true);
    await userEvent.click(await screenDom.findByRole("button", { name: "Mark as done" }));

    const rules = await twd.waitForRequests(["completeChangelog", "completeEmail"]);
    expect(rules.map((rule) => rule.request)).to.deep.equal([{ done: true }, { done: true }]);

    await screenDom.findByText("2 todos completed.");
    await screenDom.findByText("3 of 4 done");
    // The todos are in a Solid store, so this is still the row found before the click.
    twd.should(changelogRow, "contain.text", "Done");
    expect(changelogRow.isConnected).to.equal(true);
    twd.should(await screenDom.findByRole("row", { name: /Test the checkout/ }), "contain.text", "To do");
  });

  it("should edit a todo in its row and require a title", async () => {
    await mockUpdate("updateCheckout", checkout, { title: "Test the new checkout", date: "2027-01-14" });
    await twd.visit("/manage");
    await userEvent.click(await screenDom.findByRole("button", { name: "Edit Test the checkout" }));

    const title = await screenDom.findByRole("textbox", { name: "Title" });
    await userEvent.clear(title);
    await userEvent.click(await screenDom.findByRole("button", { name: "Save" }));
    twd.should(await screenDom.findByRole("alert"), "have.text", "The title is required.");
    expect(twd.getRequestCount("updateCheckout")).to.equal(0);

    await userEvent.type(title, "Test the new checkout");
    const date = await screenDom.findByLabelText("Due date");
    await userEvent.clear(date);
    await userEvent.type(date, "2027-01-14");
    await userEvent.click(await screenDom.findByRole("button", { name: "Save" }));

    const rule = await twd.waitForRequest("updateCheckout");
    expect(rule.request).to.deep.equal({ title: "Test the new checkout", date: "2027-01-14" });
    const row = await screenDom.findByRole("row", { name: /Test the new checkout/ });
    twd.should(row, "contain.text", "2027-01-14");
    expect(screenDom.queryByRole("textbox", { name: "Title" })).to.equal(null);
  });

  it("should keep a todo selected when its update fails", async () => {
    await completeWithOneFailure();

    const alert = await screenDom.findByRole("alert");
    twd.should(alert, "have.text", "1 todo could not be completed. Still selected, so you can try again.");
    twd.should(await screenDom.findByRole("status"), "have.text", "1 todo completed.");
    twd.should(await screenDom.findByRole("checkbox", { name: "Select Test the checkout" }), "be.checked");
    twd.should(await screenDom.findByRole("checkbox", { name: "Select Update the changelog" }), "not.be.checked");
    await screenDom.findByText("2 of 4 done");
  });

  it("should retry only the todo that failed", async () => {
    await completeWithOneFailure();
    await screenDom.findByText("1 selected");

    await mockUpdate("completeCheckout", checkout, { done: true });
    await userEvent.click(await screenDom.findByRole("button", { name: "Mark as done" }));

    await twd.waitForRequest("completeCheckout");
    await screenDom.findByText("3 of 4 done");
    expect(twd.getRequestCount("completeChangelog")).to.equal(1);
    expect(screenDom.queryByRole("alert")).to.equal(null);
  });

  it("should ask before deleting all the todos", async () => {
    const aliases = releaseTodos.map((todo) => `delete${todo.id}`);
    for (const { id } of releaseTodos) {
      await twd.mockRequest(`delete${id}`, {
        method: "DELETE",
        url: `/api/todos/${id}`,
        response: null,
        status: 204,
      });
    }
    await twd.visit("/manage");

    await userEvent.click(await screenDom.findByRole("checkbox", { name: "Select all todos" }));
    await userEvent.click(await screenDom.findByRole("button", { name: "Delete selected" }));
    twd.should(await screenDom.findByText("Delete 4 selected?"), "be.visible");
    expect(aliases.map((alias) => twd.getRequestCount(alias))).to.deep.equal([0, 0, 0, 0]);

    await userEvent.click(await screenDom.findByRole("button", { name: "Yes, delete" }));
    await twd.waitForRequests(aliases);
    await screenDom.findByText("4 todos deleted.");
    await screenDom.findByText("There are no todos to manage.");
  });
});
