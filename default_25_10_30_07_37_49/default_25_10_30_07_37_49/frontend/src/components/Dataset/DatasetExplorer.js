import React, { useEffect, useState } from "react";
import styled from "styled-components";
import apiClient from "../../api/apiClient.js";
import useAuth from "../../hooks/useAuth.js";

const Container = styled.div`
  max-width: 900px;
  margin: 3rem auto;
  padding: 1rem;
`;

const Title = styled.h2`
  text-align: center;
  margin-bottom: 1rem;
  color: #0a3d62;
`;

const DatasetList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 2rem 0;
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #ddd;
  border-radius: 8px;
`;

const DatasetItem = styled.li`
  padding: 0.7rem 1rem;
  border-bottom: 1px solid #eee;
  cursor: pointer;
  background-color: ${({ selected }) => (selected ? "#d6e6ff" : "white")};

  &:hover {
    background-color: #f0f7ff;
  }
`;

const Details = styled.div`
  background: white;
  padding: 1rem;
  border-radius: 8px;
  box-shadow: 0 0 8px #ccc;
`;

const DetailRow = styled.div`
  margin-bottom: 0.6rem;
  font-weight: 500;
`;

const Message = styled.div`
  text-align: center;
  color: ${({ error }) => (error ? "red" : "black")};
  margin: 1rem 0;
`;

export default function DatasetExplorer() {
  const { user } = useAuth();
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    async function fetchDatasets() {
      try {
        const res = await apiClient.get(`/datasets/${user.id}`);
        setDatasets(res.data);
        setSelectedDataset(null);
        setError("");
      } catch (err) {
        setError("Failed to load datasets");
      }
    }
    fetchDatasets();
  }, [user]);

  async function loadDatasetDetails(id) {
    try {
      const res = await apiClient.get(`/datasets/metadata/${id}`);
      setSelectedDataset(res.data);
    } catch {
      setSelectedDataset(null);
      setError("Failed to load dataset details");
    }
  }

  return (
    <Container>
      <Title>Your Datasets</Title>
      {error && <Message error>{error}</Message>}
      {datasets.length === 0 ? (
        <Message>No datasets uploaded yet.</Message>
      ) : (
        <>
          <DatasetList>
            {datasets.map((ds) => (
              <DatasetItem
                key={ds._id}
                onClick={() => loadDatasetDetails(ds._id)}
                selected={selectedDataset?._id === ds._id}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    loadDatasetDetails(ds._id);
                  }
                }}
                aria-pressed={selectedDataset?._id === ds._id}
              >
                {ds.originalName} (Uploaded: {new Date(ds.uploadDate).toLocaleDateString()})
              </DatasetItem>
            ))}
          </DatasetList>
          {selectedDataset && (
            <Details aria-live="polite">
              <h3>Dataset Details</h3>
              <DetailRow>
                <strong>Original Filename:</strong> {selectedDataset.originalName}
              </DetailRow>
              <DetailRow>
                <strong>Upload Date:</strong> {new Date(selectedDataset.uploadDate).toLocaleString()}
              </DetailRow>
              <DetailRow>
                <strong>Row Count:</strong> {selectedDataset.rowCount}
              </DetailRow>
              <DetailRow>
                <strong>Features:</strong> {selectedDataset.features.join(", ") || "None"}
              </DetailRow>
              <DetailRow>
                <strong>Target Column:</strong> {selectedDataset.targetColumn || "Not detected"}
              </DetailRow>
            </Details>
          )}
        </>
      )}
    </Container>
  );
}
