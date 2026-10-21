# AgriVision AI

## Project Overview

AgriVision AI is an AI-powered agriculture assistance system combining:

1. Plant disease detection using Computer Vision and Deep Learning.
2. Crop recommendation using Machine Learning.
3. Explainable AI for disease predictions.
4. Retrieval-Augmented Generation for agricultural knowledge.
5. A local LLM-powered agricultural assistant using Ollama.
6. User prediction and recommendation history.

The project is being developed as an academic major project.

---

# Core Objectives

## Plant Disease Detection

Input:
- Plant leaf image

Output:
- Predicted plant
- Predicted disease
- Confidence score
- Disease information
- Recommended actions
- Explainability visualization using Grad-CAM

## Crop Recommendation

Input:
- Nitrogen
- Phosphorus
- Potassium
- Temperature
- Humidity
- Soil pH
- Rainfall

Output:
- Recommended crop
- Prediction confidence
- Supporting information

## Agricultural AI Assistant

The assistant should:
- Answer agricultural questions.
- Use retrieved agricultural knowledge.
- Use disease detection results when available.
- Use crop recommendation results when available.
- Run locally using Ollama.
- Avoid inventing unsupported agricultural facts.

---

# Technology Stack

## Frontend
- React
- TypeScript
- Vite

## Backend
- Python
- FastAPI

## Machine Learning
- Python
- NumPy
- Pandas
- Scikit-learn

## Deep Learning
- PyTorch
- Transfer Learning

## Computer Vision
- OpenCV
- PIL

## Explainable AI
- Grad-CAM

## LLM
- Ollama

## RAG
- Embeddings
- Vector database
- Retrieval-Augmented Generation

## Database
- Supabase PostgreSQL

## Deployment
- Vercel for frontend
- Render for backend

---

# Development Rules

1. Do not make unnecessary architectural changes.
2. Do not delete working code without explaining why.
3. Keep ML training code separate from inference code.
4. Never commit datasets, model binaries, API keys, or secrets.
5. Environment variables must be used for secrets.
6. Keep API routes thin and business logic inside services.
7. Add tests for important backend functionality.
8. Document major architectural decisions.
9. Do not claim a feature is complete unless it has been tested.
10. Prefer free and open-source resources.
11. Do not use paid APIs unless explicitly approved.
12. Prefer local models through Ollama where practical.

---

# Dataset Policy

Every dataset used must be documented with:

- Dataset name
- Source
- License
- Number of samples
- Features
- Target labels
- Train/validation/test split
- Preprocessing steps

Do not download or commit datasets automatically without documenting their source.

---

# ML Development Policy

Every ML model should have:

1. Dataset preprocessing
2. Exploratory analysis
3. Baseline model
4. Model comparison where appropriate
5. Training
6. Validation
7. Test evaluation
8. Appropriate metrics
9. Saved model
10. Inference function
11. Version information

Never report fabricated accuracy or performance.

---

# Current Project Status

## Completed

- Project folder created
- Project planning completed
- Project structure initialized
- Backend minimal FastAPI app created
- Frontend Vite React TypeScript app initialized
- Basic project documentation (README, architecture) added
- Environment configuration templates created
- Dataset research and documentation completed
- Selected Disease Dataset: PlantVillage (via Hugging Face/arXiv)
- Selected Crop Dataset: Crop Recommendation Dataset (via Kaggle/Hugging Face)
- Dataset directory structure created
- Dataset acquisition guide and metadata created
- Initial EDA scripts implemented
- PlantVillage `color/` EDA completed (54,305 images, 38 classes)
- Identified significant class imbalance in PlantVillage
- Confirmed image consistency (256x256, JPEG)
- Crop Recommendation EDA completed (2,200 samples, 22 classes)
- Verified Crop Recommendation dataset is perfectly balanced and clean
- Crop recommendation baseline modeling: COMPLETE
    - Models evaluated: LogisticRegression, DecisionTree, RandomForest, GradientBoosting, SVM, KNN
    - Selected baseline model: RandomForest (Val F1-Macro: 0.9909, Test Acc: 0.9970)
- Crop Recommendation split and preprocessing design implemented
- PlantVillage split and preprocessing design implemented
- Plant Disease training infrastructure: COMPLETE
- Plant Disease ResNet18 training: COMPLETE
- Plant Disease held-out test evaluation: COMPLETE
- Crop recommendation model integration: COMPLETE
- Plant disease model integration: COMPLETE
- FastAPI inference endpoints: COMPLETE
- API validation: COMPLETE
- Frontend API integration: COMPLETE
- Disease Detection UI connectivity: COMPLETE
- Crop Recommendation UI connectivity: COMPLETE

## In Progress

- Project initialization (Complete)

## Pending

- Build the production-quality React frontend dashboard and connect it to the FastAPI APIs.
- Build disease detection pipeline
- Implement Grad-CAM
- Build RAG pipeline
- Integrate Ollama
- Implement Supabase
- Implement authentication
- Build dashboard
- Add prediction history
- Add tests
- Deploy application
- Complete documentation

---

## Current Priority

The current task is:

Run the Plant Disease ResNet18 baseline experiment and evaluate it on the held-out test set.


---

# Session Log

Each development session should update this section.

## Session 1

Status:
- Project initialized

Completed:
- Empty project directory created

Next:
- Create base directory structure
- Initialize backend
- Initialize frontend
- Create development configuration
---

# Frontend Design Workflow

## UI Implementation Rules

Before implementing any UI, Claude MUST:
1. Understand the product, the user, and the primary user journey.
2. Inspect the existing application architecture.
3. Read `.claude/DESIGN.md`.
4. Read `.claude/DESIGN_REFERENCES.md`.
5. Use the `frontend-design` skill methodology.
6. Establish a visual direction and get approval before coding.

## UI Prohibitions (Anti-Patterns)
Do NOT automatically produce:
- Generic SaaS dashboards or landing pages.
- Excessive cards or rounded rectangles without structural purpose.
- Purple/blue gradients without a scientific justification.
- Decorative blobs, meaningless icons, or excessive badges.
- Giant generic hero sections or repetitive three-card layouts.
- Default shadcn/Tailwind appearance without customization.
- Generic "AI" visual language (e.g., "sparkles" everywhere).

The interface must feel deliberately designed for Agricultural Intelligence.
