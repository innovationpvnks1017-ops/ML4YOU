# ML Training Platform

## Project Overview

The ML Training Platform is a full-stack web application that allows users to upload datasets (CSV), explore their data, select machine learning models, initiate training processes powered by Python scripts, and analyze the training results with interactive visualizations. The platform supports user authentication, role-based access control (Normal users, Admin, SuperAdmin), dataset management, real-time training progress streaming, and an admin panel to manage users and training logs.

---

## Features

- User signup, login, and JWT-based authentication.
- Role-based access control: Normal, Admin, SuperAdmin.
- Upload and manage CSV datasets with automatic feature and target detection.
- Start ML model training processes (Supervised, Unsupervised, NLP, CV models).
- Real-time streaming of training progress and metrics.
- Interactive dashboard displaying user statistics and recent training logs.
- Dataset explorer with metadata and sample viewing.
- Model selection with detailed descriptions.
- Results analysis with charts: ROC curve, confusion matrix, feature importance, residuals.
- Admin panel for managing users and viewing training logs.
- Dockerized backend, frontend, and MongoDB database for easy deployment.

---

## Prerequisites

- Node.js v18.x or higher
- npm v8.x or higher
- Python 3.8 or higher with pip
- MongoDB 6.0 or higher
- Docker and Docker Compose (optional, for containerized deployment)

---

## Installation and Setup

### Backend Setup

1. Clone the repository and navigate to the root directory.

2. Create a `.env` file in the root folder based on `.env.example`:

   