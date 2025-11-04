import React, { useState } from "react";
import styled from "styled-components";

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

const GroupTitle = styled.h3`
  margin-bottom: 1rem;
  color: #0984e3;
`;

const CardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(250px,1fr));
  gap: 1rem;
`;

const Card = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 12px rgba(0,0,0,0.1);
  padding: 1.2rem;
  cursor: pointer;
  border: 2px solid ${({ selected }) => (selected ? "#0984e3" : "transparent")};
  transition: border-color 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;

  &:hover {
    border-color: #0984e3;
  }
`;

const Icon = styled.div`
  font-size: 3rem;
  margin-bottom: 0.8rem;
`;

const ModelName = styled.h4`
  margin: 0 0 0.5rem 0;
`;

const Description = styled.p`
  text-align: center;
  font-size: 0.9rem;
  color: #636e72;
`;

const Button = styled.button`
  margin-top: 2rem;
  display: block;
  padding: 0.8rem 2rem;
  font-size: 1rem;
  background-color: #0984e3;
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  margin-left: auto;
  margin-right: auto;

  &:disabled {
    background-color: #b2bec3;
    cursor: not-allowed;
  }
`;

const modelsByType = {
  Supervised: [
    {
      modelName: "RandomForest",
      description: "Random Forest classifier for structured data.",
      icon: "🌲"
    },
    {
      modelName: "LogisticRegression",
      description: "Logistic Regression for binary classification.",
      icon: "📈"
    },
    {
      modelName: "SVM",
      description: "Support Vector Machine for classification.",
      icon: "🎯"
    },
    {
      modelName: "DecisionTree",
      description: "Decision Tree classifier for interpretable results.",
      icon: "🌳"
    }
  ],
  Unsupervised: [
    {
      modelName: "KMeans",
      description: "K-Means clustering for grouping data points.",
      icon: "🔵"
    },
    {
      modelName: "PCA",
      description: "Principal Component Analysis for dimensionality reduction.",
      icon: "📊"
    }
  ],
  NLP: [
    {
      modelName: "SentimentAnalysis",
      description: "Sentiment analysis using TextBlob.",
      icon: "📝"
    }
  ],
  CV: [
    {
      modelName: "CNN",
      description: "Convolutional Neural Network demo for images.",
      icon: "🖼️"
    }
  ]
};

export default function ModelSelection({ onSelect }) {
  const [selectedModel, setSelectedModel] = useState(null);
  const [selectedType, setSelectedType] = useState(null);

  function handleCardClick(type, modelName) {
    setSelectedType(type);
    setSelectedModel(modelName);
  }

  function handleConfirm() {
    if (onSelect && selectedModel && selectedType) {
      onSelect({ modelName: selectedModel, learningType: selectedType });
    }
  }

  return (
    <Container>
      <Title>Select a Model</Title>
      {Object.entries(modelsByType).map(([type, models]) => (
        <div key={type}>
          <GroupTitle>{type}</GroupTitle>
          <CardsGrid>
            {models.map(({ modelName, description, icon }) => (
              <Card
                key={modelName}
                selected={selectedModel === modelName && selectedType === type}
                onClick={() => handleCardClick(type, modelName)}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    handleCardClick(type, modelName);
                  }
                }}
                aria-pressed={selectedModel === modelName && selectedType === type}
              >
                <Icon aria-label={`${modelName} icon`}>{icon}</Icon>
                <ModelName>{modelName}</ModelName>
                <Description>{description}</Description>
              </Card>
            ))}
          </CardsGrid>
        </div>
      ))}
      <Button onClick={handleConfirm} disabled={!selectedModel}>
        Confirm Selection
      </Button>
    </Container>
  );
}
