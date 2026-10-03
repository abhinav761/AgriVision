# Architecture Plan: AgriVision AI

## Overview
AgriVision AI is designed as a decoupled system with a React frontend and a FastAPI backend, leveraging Machine Learning for analysis and a local LLM for assistance.

## System Components

### 1. Frontend (React + TypeScript + Vite)
- **User Interface**: Dashboard for uploading images, entering soil data, and chatting with the AI assistant.
- **State Management**: React hooks for handling prediction results and user history.
- **API Client**: Axios/Fetch for communicating with the FastAPI backend.

### 2. Backend (FastAPI)
- **API Layer**: Thin REST endpoints for handling requests.
- **Service Layer**: Business logic for coordinating ML models and RAG.
- **ML Pipelines**:
    - **Disease Detection**: PyTorch-based CNN for image classification.
    - **Crop Recommendation**: Scikit-learn based regression/classification.
- **Explainability**: Grad-CAM implementation for visualizing disease detection focus areas.

### 3. Knowledge & AI Layer
- **Ollama**: Local LLM for the Agricultural AI Assistant.
- **RAG Pipeline**: Vector database for retrieving trusted agricultural knowledge to ground LLM responses.
- **Database**: Supabase PostgreSQL for storing user profiles and prediction history.

## Data Flow
1. **Disease Detection**: Image $\rightarrow$ Backend $\rightarrow$ PyTorch Model $\rightarrow$ Prediction + Grad-CAM $\rightarrow$ Frontend.
2. **Crop Recommendation**: Soil Data $\rightarrow$ Backend $\rightarrow$ ML Model $\rightarrow$ Recommendation $\rightarrow$ Frontend.
3. **AI Assistant**: Query $\rightarrow$ Backend $\rightarrow$ RAG $\rightarrow$ Ollama $\rightarrow$ Answer $\rightarrow$ Frontend.
