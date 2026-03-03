import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationDisplay } from "../ToolInvocationDisplay";

afterEach(() => {
  cleanup();
});

// str_replace_editor tests
test("shows 'Creating' message for str_replace_editor create command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Creating /App.jsx")).toBeDefined();
  expect(screen.getByTestId("loading-indicator")).toBeDefined();
});

test("shows 'Editing' message for str_replace_editor str_replace command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "str_replace", path: "/components/Button.tsx" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Editing /components/Button.tsx")).toBeDefined();
});

test("shows 'Inserting into' message for str_replace_editor insert command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "insert", path: "/utils.js" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Inserting into /utils.js")).toBeDefined();
});

test("shows 'Reading' message for str_replace_editor view command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "view", path: "/config.json" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Reading /config.json")).toBeDefined();
});

test("shows 'Modifying' for unknown str_replace_editor command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "unknown_command", path: "/test.js" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Modifying /test.js")).toBeDefined();
});

// file_manager tests
test("shows 'Renaming' message for file_manager rename command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "file_manager",
        args: { command: "rename", path: "/old.js", new_path: "/new.js" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Renaming /old.js to /new.js")).toBeDefined();
});

test("shows 'Deleting' message for file_manager delete command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "file_manager",
        args: { command: "delete", path: "/unwanted.js" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Deleting /unwanted.js")).toBeDefined();
});

test("shows 'Managing' for unknown file_manager command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "file_manager",
        args: { command: "unknown", path: "/file.js" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Managing /file.js")).toBeDefined();
});

// Unknown tool tests
test("shows tool name for unknown tools", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "custom_tool",
        args: {},
        state: "call",
      }}
    />
  );

  expect(screen.getByText("custom_tool")).toBeDefined();
});

// State tests
test("shows loading indicator when state is 'call'", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "call",
      }}
    />
  );

  expect(screen.getByTestId("loading-indicator")).toBeDefined();
});

test("shows loading indicator when state is 'partial-call'", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "partial-call",
      }}
    />
  );

  expect(screen.getByTestId("loading-indicator")).toBeDefined();
});

test("shows completed indicator when state is 'result' with result", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "result",
        result: "File created successfully",
      }}
    />
  );

  expect(screen.getByTestId("completed-indicator")).toBeDefined();
});

test("shows loading indicator when state is 'result' but no result value", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "result",
        result: undefined,
      }}
    />
  );

  expect(screen.getByTestId("loading-indicator")).toBeDefined();
});

// Edge cases
test("handles missing path gracefully", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "create" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Creating file")).toBeDefined();
});

test("handles missing command gracefully", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { path: "/test.js" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Modifying /test.js")).toBeDefined();
});

test("renders with correct test id", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "call",
      }}
    />
  );

  expect(screen.getByTestId("tool-invocation-display")).toBeDefined();
});
