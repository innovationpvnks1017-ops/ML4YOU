import React, { useState } from "react";
import styled from "styled-components";
import apiClient from "../../api/apiClient.js";

const Container = styled.div`
  max-width: 500px;
  margin: 3rem auto;
  padding: 2rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 0 10px #ccc;
`;

const Title = styled.h2`
  margin-bottom: 1rem;
  text-align: center;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.7rem;
  margin-bottom: 1rem;
  border-radius: 6px;
  border: 1px solid #bbb;
  font-size: 1rem;
`;

const Button = styled.button`
  width: 100%;
  background-color: #0074d9;
  color: white;
  padding: 0.8rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;

  &:hover {
    background-color: #005fa3;
  }
`;

const ProgressBar = styled.progress`
  width: 100%;
  height: 20px;
  margin-bottom: 1rem;
`;

const Message = styled.div`
  margin-top: 1rem;
  font-weight: 600;
  text-align: center;
  color: ${({ error }) => (error ? "red" : "green")};
`;

export default function DatasetUpload() {
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleFileChange(e) {
    setFile(e.target.files[0]);
    setMessage("");
    setError("");
    setUploadProgress(0);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");
    setUploadProgress(0);

    if (!file) {
      setError("Please select a CSV file to upload");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Only CSV files are allowed");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await apiClient.post("/datasets/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        }
      });
      setMessage(`Upload successful! Dataset ID: ${response.data.datasetId}`);
      setFile(null);
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Upload failed due to network or server error");
      }
    }
  }

  return (
    <Container>
      <Title>Upload Dataset (CSV)</Title>
      <form onSubmit={handleSubmit} noValidate>
        <Input type="file" accept=".csv,text/csv" onChange={handleFileChange} />
        {uploadProgress > 0 && <ProgressBar max="100" value={uploadProgress} />}
        <Button type="submit">Upload</Button>
      </form>
      {message && <Message>{message}</Message>}
      {error && <Message error>{error}</Message>}
    </Container>
  );
}
