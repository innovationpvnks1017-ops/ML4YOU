import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "../../src/components/Auth/Login.js";
import apiClient from "../../src/api/apiClient.js";
import { BrowserRouter } from "react-router-dom";

jest.mock("../../src/api/apiClient.js");

describe("Login Component", () => {
  test("renders login form", () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /log in/i })).toBeInTheDocument();
  });

  test("shows error if inputs are empty", async () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));
    expect(await screen.findByText(/email and password are required/i)).toBeInTheDocument();
  });

  test("shows error on failed login", async () => {
    apiClient.post.mockRejectedValue({
      response: { data: { message: "Invalid credentials" } }
    });

    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByPlaceholderText(/password/i), { target: { value: "wrongpass" } });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument();
  });

  test("calls login and navigates on success", async () => {
    const fakeToken = "fake.jwt.token";
    const fakeUser = { id: "123", username: "testuser", email: "test@example.com", role: "Normal" };
    apiClient.post.mockResolvedValue({ data: { token: fakeToken, user: fakeUser } });

    const loginMock = jest.fn();
    jest.mock("../../src/hooks/useAuth.js", () => () => ({ login: loginMock }));

    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByPlaceholderText(/password/i), { target: { value: "correctpass" } });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith(fakeToken, fakeUser);
    });
  });
});
