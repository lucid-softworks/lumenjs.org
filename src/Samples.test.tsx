// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Examples, Install } from "./Samples";
afterEach(cleanup);
test("Windows separates the engine download from the runtime installer", () => {
  render(<Install />);
  fireEvent.click(screen.getByText("Windows"));
  expect(screen.queryByText(/install.sh/)).toBeNull();
  expect(screen.getByText(/standalone engine/)).toBeTruthy();
  fireEvent.click(screen.getByText("macOS & Linux"));
  expect(screen.getByText(/install.sh/)).toBeTruthy();
});
test("selecting an example updates the source", () => {
  render(<Examples />);
  fireEvent.click(screen.getByText("Timers"));
  expect(screen.getByText(/queueMicrotask/)).toBeTruthy();
  expect(screen.queryByText(/Lumen.serve/)).toBeNull();
});
