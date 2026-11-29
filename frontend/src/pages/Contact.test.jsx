import React, { act } from "react";
import { createRoot } from "react-dom/client";
import Contact from "./Contact";

jest.mock("framer-motion", () => {
  const React = require("react");
  const element = (tag) => ({ children, initial, animate, exit, transition, whileHover, whileTap, ...props }) =>
    React.createElement(tag, props, children);
  return {
    motion: { div: element("div"), form: element("form"), button: element("button") },
    AnimatePresence: ({ children }) => children,
  };
});

jest.mock("../components/StarBorder", () => () => null);

let container;
let root;
let originalApiUrl;

beforeEach(() => {
  jest.useFakeTimers();
  global.IS_REACT_ACT_ENVIRONMENT = true;
  originalApiUrl = process.env.REACT_APP_API_URL;
  process.env.REACT_APP_API_URL = "http://localhost:5000";
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<Contact />));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  jest.useRealTimers();
  delete global.fetch;
  delete global.IS_REACT_ACT_ENVIRONMENT;
  if (originalApiUrl === undefined) delete process.env.REACT_APP_API_URL;
  else process.env.REACT_APP_API_URL = originalApiUrl;
});

async function submitForm() {
  container.querySelector('[name="name"]').value = "Visitor";
  container.querySelector('[name="email"]').value = "visitor@example.com";
  container.querySelector('[name="subject"]').value = "Project inquiry";
  container.querySelector('[name="message"]').value = "I would like to discuss a project.";
  await act(async () => {
    container.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
}

test("sends the visitor's details to the configured backend", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ message: "Message sent successfully." }),
  });

  await submitForm();

  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:5000/api/contact",
    expect.objectContaining({
      method: "POST",
      body: expect.stringContaining('"email":"visitor@example.com"'),
    })
  );
  expect(container.textContent).toContain("Message sent");
  expect(container.querySelector('[name="message"]').value).toBe("");
});

test("stops loading and warns when delivery cannot be confirmed", async () => {
  global.fetch = jest.fn((_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener("abort", () => reject(Object.assign(new Error("Aborted"), { name: "AbortError" })));
  }));

  await submitForm();
  expect(container.querySelector('button[type="submit"]').disabled).toBe(true);

  await act(async () => { jest.advanceTimersByTime(45000); });

  expect(container.textContent).toContain("Delivery not confirmed");
  expect(container.textContent).toContain("may still have been sent");
  expect(container.querySelector('button[type="submit"]').disabled).toBe(false);
  expect(container.querySelector('[name="message"]').value).toBe("I would like to discuss a project.");
});
