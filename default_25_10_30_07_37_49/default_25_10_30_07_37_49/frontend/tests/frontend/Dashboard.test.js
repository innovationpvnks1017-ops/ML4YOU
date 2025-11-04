import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import Dashboard from "../../src/components/Dashboard/Dashboard.js";
import apiClient from "../../src/api/apiClient.js";
import { BrowserRouter } from "react-router-dom";

jest.mock("../../src/api/apiClient.js");

const fakeUser = { id: "user123", username: "testuser" };

jest.mock("../../src/hooks/useAuth.js", () => () => ({
  user: fakeUser,
  token: "fake.token"
}));

describe("Dashboard Component", () => {
  test("renders user welcome message", async () => {
    apiClient.get.mockImplementation((url) => {
      if (url === `/datasets/${fakeUser.id}`) {
        return Promise.resolve({ data: [{ _id: "ds1" }, { _id: "ds2" }] });
      }
      if (url === `/training/logs/${fakeUser.id}`) {
        return Promise.resolve({ data: [{ _id: "log1", modelName: "RF", learningType: "Supervised", timestamp: new Date().toISOString() }] });
      }
      return Promise.resolve({ data: [] });
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    expect(screen.getByText(/welcome, testuser/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("2")).toBeInTheDocument();
      expect(screen.getByText("1")).toBeInTheDocument();
      expect(screen.getByText(/rf/i)).toBeInTheDocument();
    });
  });

  test("shows error on fetch failure", async () => {
    apiClient.get.mockRejectedValue(new Error("Network error"));

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/failed to load dashboard data/i)).toBeInTheDocument();
    });
  });
});
