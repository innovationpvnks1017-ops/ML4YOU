import React, { useEffect, useState } from "react";
import styled from "styled-components";
import apiClient from "../../api/apiClient.js";
import useAuth from "../../hooks/useAuth.js";

const Container = styled.div`
  max-width: 1000px;
  margin: 3rem auto;
  padding: 1rem;
`;

const Title = styled.h2`
  text-align: center;
  color: #0a3d62;
  margin-bottom: 1.5rem;
`;

const Tabs = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 1.5rem;
  gap: 1rem;
`;

const TabButton = styled.button`
  padding: 0.6rem 1.2rem;
  border: none;
  background-color: ${({ active }) => (active ? "#0984e3" : "#dfe6e9")};
  color: ${({ active }) => (active ? "white" : "#636e72")};
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;

  &:hover {
    background-color: #74b9ff;
    color: white;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-family: monospace;
`;

const Th = styled.th`
  border-bottom: 2px solid #ddd;
  padding: 0.8rem;
  text-align: left;
`;

const Td = styled.td`
  border-bottom: 1px solid #eee;
  padding: 0.6rem;
`;

const Select = styled.select`
  padding: 0.3rem 0.5rem;
  border-radius: 6px;
  border: 1px solid #bbb;
`;

const Button = styled.button`
  padding: 0.3rem 0.8rem;
  margin-left: 0.5rem;
  border-radius: 6px;
  border: none;
  background-color: ${({ danger }) => (danger ? "#d63031" : "#0984e3")};
  color: white;
  cursor: pointer;
  font-weight: 600;

  &:hover {
    background-color: ${({ danger }) => (danger ? "#b71c1c" : "#74b9ff")};
  }
`;

const Message = styled.div`
  margin: 1rem 0;
  font-weight: 600;
  color: ${({ error }) => (error ? "red" : "green")};
  text-align: center;
`;

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    if (activeTab === "users") {
      fetchUsers();
    } else if (activeTab === "logs") {
      fetchLogs();
    }
  }, [activeTab]);

  async function fetchUsers() {
    setError("");
    setMessage("");
    try {
      const res = await apiClient.get("/admin/users");
      setUsers(res.data);
    } catch {
      setError("Failed to load users");
    }
  }

  async function fetchLogs() {
    setError("");
    setMessage("");
    try {
      const res = await apiClient.get("/admin/logs");
      setLogs(res.data);
    } catch {
      setError("Failed to load training logs");
    }
  }

  async function handleRoleChange(userId, newRole) {
    setError("");
    setMessage("");
    try {
      await apiClient.put(`/admin/users/${userId}/role`, { role: newRole });
      setMessage("User role updated");
      fetchUsers();
    } catch {
      setError("Failed to update role");
    }
  }

  async function handleDeleteUser(userId) {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
      return;
    }
    setError("");
    setMessage("");
    try {
      await apiClient.delete(`/admin/users/${userId}`);
      setMessage("User deleted");
      fetchUsers();
    } catch {
      setError("Failed to delete user");
    }
  }

  return (
    <Container>
      <Title>Admin Panel</Title>
      <Tabs role="tablist">
        <TabButton
          active={activeTab === "users"}
          onClick={() => setActiveTab("users")}
          role="tab"
          aria-selected={activeTab === "users"}
        >
          User Management
        </TabButton>
        <TabButton
          active={activeTab === "logs"}
          onClick={() => setActiveTab("logs")}
          role="tab"
          aria-selected={activeTab === "logs"}
        >
          Training Logs
        </TabButton>
      </Tabs>

      {error && <Message error>{error}</Message>}
      {message && <Message>{message}</Message>}

      {activeTab === "users" && (
        <>
          {users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            <Table aria-label="User Management Table">
              <thead>
                <tr>
                  <Th>Username</Th>
                  <Th>Email</Th>
                  <Th>Role</Th>
                  <Th>Created At</Th>
                  <Th>Actions</Th>
                </tr>
              </thead>
              <tbody>
                {users.map(({ _id, username, email, role, createdAt }) => (
                  <tr key={_id}>
                    <Td>{username}</Td>
                    <Td>{email}</Td>
                    <Td>
                      {user.role === "SuperAdmin" ? (
                        <Select
                          value={role}
                          onChange={(e) => handleRoleChange(_id, e.target.value)}
                          aria-label={`Change role for ${username}`}
                        >
                          <option value="Normal">Normal</option>
                          <option value="Admin">Admin</option>
                          <option value="SuperAdmin">SuperAdmin</option>
                        </Select>
                      ) : (
                        role
                      )}
                    </Td>
                    <Td>{new Date(createdAt).toLocaleString()}</Td>
                    <Td>
                      {user.role === "SuperAdmin" && user._id !== _id && (
                        <Button
                          danger
                          onClick={() => handleDeleteUser(_id)}
                          aria-label={`Delete user ${username}`}
                        >
                          Delete
                        </Button>
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </>
      )}

      {activeTab === "logs" && (
        <>
          {logs.length === 0 ? (
            <p>No training logs found.</p>
          ) : (
            <Table aria-label="Training Logs Table">
              <thead>
                <tr>
                  <Th>User ID</Th>
                  <Th>Dataset ID</Th>
                  <Th>Model Name</Th>
                  <Th>Learning Type</Th>
                  <Th>Timestamp</Th>
                </tr>
              </thead>
              <tbody>
                {logs.map(({ _id, userId, datasetId, modelName, learningType, timestamp }) => (
                  <tr key={_id}>
                    <Td>{userId}</Td>
                    <Td>{datasetId}</Td>
                    <Td>{modelName}</Td>
                    <Td>{learningType}</Td>
                    <Td>{new Date(timestamp).toLocaleString()}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </>
      )}
    </Container>
  );
}
