import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

vi.mock("./api", () => ({
  api: {
    getMembers: vi.fn(),
    getMember: vi.fn(),
    createMember: vi.fn(),
    updateMember: vi.fn(),
    deleteMember: vi.fn(),
    getTransactions: vi.fn(),
    createTransaction: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    me: vi.fn(),
    adminAdjust: vi.fn(),
    adminSetRole: vi.fn(),
    adminSetActive: vi.fn(),
  },
}));

import { api } from "./api";

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("renders login page when not authenticated", () => {
    api.me.mockRejectedValue(new Error("Unauthorized"));
    render(<App />);
    expect(screen.getByText(/sign in/i)).toBeInTheDocument();
  });

  it("shows members list after login", async () => {
    api.me.mockResolvedValue({ id: 1, email: "test@test.com", role: "USER", fullName: "Test User", walletBalance: 100, active: true });
    api.getMembers.mockResolvedValue([
      { id: 1, email: "a@b.com", fullName: "Alice", walletBalance: 50, role: "USER", active: true },
    ]);
    render(<App />);
    await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());
  });
});