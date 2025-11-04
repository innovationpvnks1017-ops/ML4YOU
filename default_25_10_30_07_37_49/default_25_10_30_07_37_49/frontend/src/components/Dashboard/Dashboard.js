import React, { useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";
import apiClient from "../../api/apiClient.js";
import useAuth from "../../hooks/useAuth.js";

const gradientAnimation = keyframes`
  0% {
    background-position: 0% 50%;
  }

  50% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0% 50%;
  }
`;

const Container = styled.div`
  padding: 2rem;
  max-width: 900px;
  margin: 0 auto;
`;

const Title = styled.h1`
  text-align: center;
  color: #0a3d62;
  margin-bottom: 2rem;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(200px,1fr));
  gap: 1.5rem;
`;

const Card = styled.div`
  padding: 1.5rem;
  border-radius: 15px;
  background: linear-gradient(270deg, #74b9ff, #a29bfe, #74b9ff);
  background-size: 600% 600%;
  animation: ${gradientAnimation} 15s ease infinite;
  color: white;
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
  text-align: center;
  font-weight: 700;
  font-size: 1.25rem;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
`;

const Label = styled.div`
  font-size: 0.9rem;
  opacity: 0.8;
  margin-top: 0.5rem;
`;

const RecentLogs = styled.div`
  margin-top: 3rem;
`;

const LogItem = styled.div`
  padding: 0.8rem 1rem;
  border-bottom: 1px solid #ddd;
  font-family: monospace;
  font-size: 0.9rem;
  background: #f0f4f7;
  border-radius: 8px;
  margin-bottom: 0.75rem;
`;

export default function Dashboard() {
  const { user } = useAuth();
  const [datasetsCount, setDatasetsCount] = useState(0);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    async function fetchData() {
      try {
        const datasetsRes = await apiClient.get(`/datasets/${user.id}`);
        setDatasetsCount(datasetsRes.data.length);

        const logsRes = await apiClient.get(`/training/logs/${user.id}`);
        setTrainingLogs(logsRes.data.slice(0, 5)); // show recent 5 logs
      } catch (err) {
        setError("Failed to load dashboard data");
      }
    }
    fetchData();
  }, [user]);

  return (
    <Container>
      <Title>Welcome, {user?.username}</Title>
      {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
      <StatsGrid>
        <Card>
          {datasetsCount}
          <Label>Uploaded Datasets</Label>
        </Card>
        <Card>
          {trainingLogs.length}
          <Label>Recent Training Logs</Label>
        </Card>
      </StatsGrid>

      <RecentLogs>
        <h2>Recent Training Logs</h2>
        {trainingLogs.length === 0 && <p>No recent logs found.</p>}
        {trainingLogs.map((log) => (
          <LogItem key={log._id}>
            <div>
              <strong>Model:</strong> {log.modelName} | <strong>Type:</strong> {log.learningType}
            </div>
            <div>
              <strong>Timestamp:</strong> {new Date(log.timestamp).toLocaleString()}
            </div>
          </LogItem>
        ))}
      </RecentLogs>
    </Container>
  );
}
