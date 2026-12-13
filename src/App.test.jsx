import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App";

vi.mock("./api", () => {
  const mockApi = vi.fn(async () => ({ site_title: "Krest Victory" }));
  mockApi.getMembers = vi.fn();
  mockApi.getMember = vi.fn();
  mockApi.createMember = vi.fn();
  mockApi.updateMember = vi.fn();
  mockApi.deleteMember = vi.fn();
  mockApi.getTransactions = vi.fn();
  mockApi.createTransaction = vi.fn();
  mockApi.login = vi.fn();
  mockApi.logout = vi.fn();
  mockApi.me = vi.fn();
  mockApi.adminAdjust = vi.fn();
  mockApi.adminSetRole = vi.fn();
  mockApi.adminSetActive = vi.fn();
  return { api: mockApi };
});

import { api } from "./api";

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("renders login page when not authenticated", () => {
    render(<App />);
    expect(screen.getByText(/Log in/i)).toBeTruthy();
  });

  it("renders Krest Victory branding", () => {
    render(<App />);
    expect(screen.getAllByText(/Krest Victory/i).length).toBeGreaterThan(0);
  });
});
