import React from "react";
import styled from "styled-components";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";

const Container = styled.div`
  max-width: 900px;
  margin: 3rem auto;
  padding: 1rem;
`;

const Title = styled.h2`
  text-align: center;
  color: #0a3d62;
  margin-bottom: 2rem;
`;

const ChartSection = styled.div`
  margin-bottom: 2.5rem;
`;

const ChartTitle = styled.h3`
  margin-bottom: 1rem;
  color: #0984e3;
`;

const NoData = styled.div`
  text-align: center;
  color: #b2bec3;
  font-style: italic;
`;

export default function ResultsAnalysis({ metrics }) {
  if (!metrics) {
    return (
      <Container>
        <Title>Training Results</Title>
        <NoData>No metrics available</NoData>
      </Container>
    );
  }

  // Helper to transform confusion matrix to data for BarChart
  const getConfusionMatrixData = (matrix) => {
    if (!Array.isArray(matrix) || matrix.length === 0) return [];
    return matrix.map((row, i) => {
      const obj = { name: `Class ${i}` };
      row.forEach((val, j) => {
        obj[`Predicted ${j}`] = val;
      });
      return obj;
    });
  };

  // Dummy ROC curve data if provided
  const rocData = metrics.roc_curve || null; // expects array of {fpr, tpr}

  // Feature importance if available
  const featureImportance = metrics.feature_importance || null; // expects {featureName: importance}

  // Residual plot data for regression if available
  const residuals = metrics.residuals || null; // expects array of {predicted, residual}

  return (
    <Container>
      <Title>Training Results</Title>

      {metrics.accuracy !== undefined && (
        <ChartSection>
          <ChartTitle>Accuracy</ChartTitle>
          <p>{(metrics.accuracy * 100).toFixed(2)}%</p>
        </ChartSection>
      )}

      {metrics.confusion_matrix && (
        <ChartSection>
          <ChartTitle>Confusion Matrix</ChartTitle>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={getConfusionMatrixData(metrics.confusion_matrix)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              {metrics.confusion_matrix[0].map((_, index) => (
                <Bar
                  key={`bar-${index}`}
                  dataKey={`Predicted ${index}`}
                  stackId="a"
                  fill={`hsl(${(index * 90) % 360}, 70%, 50%)`}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      )}

      {rocData && rocData.length > 0 && (
        <ChartSection>
          <ChartTitle>ROC Curve</ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={rocData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="fpr" label={{ value: "False Positive Rate", position: "insideBottomRight", offset: -5 }} />
              <YAxis label={{ value: "True Positive Rate", angle: -90, position: "insideLeft" }} domain={[0, 1]} />
              <Tooltip />
              <Line type="monotone" dataKey="tpr" stroke="#0984e3" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
      )}

      {featureImportance && (
        <ChartSection>
          <ChartTitle>Feature Importance</ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={Object.entries(featureImportance)
                .map(([feature, value]) => ({ feature, value }))
                .sort((a, b) => b.value - a.value)}
              layout="vertical"
              margin={{ left: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="feature" type="category" />
              <Tooltip />
              <Bar dataKey="value" fill="#0984e3" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      )}

      {residuals && (
        <ChartSection>
          <ChartTitle>Residual Plot</ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={residuals}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="predicted" label={{ value: "Predicted", position: "insideBottomRight", offset: -5 }} />
              <YAxis label={{ value: "Residual", angle: -90, position: "insideLeft" }} />
              <Tooltip />
              <Line type="monotone" dataKey="residual" stroke="#e17055" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
      )}
    </Container>
  );
}
