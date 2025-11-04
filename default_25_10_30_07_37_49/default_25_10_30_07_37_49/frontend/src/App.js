import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./components/Auth/Login.js";
import Signup from "./components/Auth/Signup.js";
import Dashboard from "./components/Dashboard/Dashboard.js";
import DatasetUpload from "./components/Dataset/DatasetUpload.js";
import DatasetExplorer from "./components/Dataset/DatasetExplorer.js";
import ModelSelection from "./components/ModelSelection/ModelSelection.js";
import ResultsAnalysis from "./components/Results/ResultsAnalysis.js";
import AdminPanel from "./components/Admin/AdminPanel.js";
import Navbar from "./components/Layout/Navbar.js";

import useAuth from "./hooks/useAuth.js";

function PrivateRoute({ children }) {
  const { token } = useAuth();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user || (user.role !== "Admin" && user.role !== "SuperAdmin")) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/dataset/upload"
          element={
            <PrivateRoute>
              <DatasetUpload />
            </PrivateRoute>
          }
        />
        <Route
          path="/dataset/explorer"
          element={
            <PrivateRoute>
              <DatasetExplorer />
            </PrivateRoute>
          }
        />
        <Route
          path="/model-selection"
          element={
            <PrivateRoute>
              <ModelSelection />
            </PrivateRoute>
          }
        />
        <Route
          path="/results-analysis"
          element={
            <PrivateRoute>
              <ResultsAnalysis />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          }
        />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}
