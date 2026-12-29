import { twd, userEvent, screenDom, expect } from "twd-js";
import { describe, it, beforeEach } from "twd-js/runner";

describe("Hello World Page", () => {
  beforeEach(() => {
    twd.clearRequestMockRules();
  });

  it("should display the welcome title and count clicks", async () => {
    await twd.visit("/");

    const title = await screenDom.findByRole("heading", { name: "Welcome to TWD" });
    twd.should(title, "be.visible");

    // Solid updates the text in place, so this is the same button after every click.
    const counterButton = await screenDom.findByRole("button", { name: "Count is 0" });
    await userEvent.click(counterButton);
    twd.should(counterButton, "have.text", "Count is 1");

    await userEvent.click(counterButton);
    twd.should(counterButton, "have.text", "Count is 2");
  });

  it("should start the counter at zero on every visit", async () => {
    await twd.visit("/");
    await userEvent.click(await screenDom.findByRole("button", { name: "Count is 0" }));
    await screenDom.findByRole("button", { name: "Count is 1" });

    await twd.visit("/");
    await screenDom.findByRole("button", { name: "Count is 0" });
  });

  it("should go back home from an unknown page", async () => {
    await twd.visit("/does-not-exist");
    await screenDom.findByRole("heading", { name: "Page Not Found" });

    await userEvent.click(await screenDom.findByRole("link", { name: "Go Back Home" }));
    await screenDom.findByRole("heading", { name: "Welcome to TWD" });
    expect(window.location.pathname).to.equal("/");
  });
});
