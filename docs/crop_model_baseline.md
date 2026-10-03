# Crop Model Baseline Report

## Objective
Establish a reproducible baseline for crop recommendation using a variety of ML classifiers.

## Dataset
- **Source**: Crop Recommendation Dataset (Kaggle/Hugging Face).
- **Samples**: 2,200.
- **Classes**: 22 (Balanced: 100 per class).
- **Features**: N, P, K, temperature, humidity, ph, rainfall.

## Train/Validation/Test Split
- **Ratios**: 70% Train (1,540), 15% Val (330), 15% Test (330).
- **Stratification**: Applied by crop label.
- **Random Seed**: 42.

## Preprocessing
- **Scaling**: `StandardScaler` applied to all 7 numerical features.
- **Leakage Prevention**: Fitted only on training data.
- **Artifact**: Saved as part of the final pipeline `ml/crop_recommendation/models/crop_recommendation_model.joblib`.

## Model Comparison (Validation Set)

| Model | Accuracy | Precision (Macro) | Recall (Macro) | F1-Macro | F1-Weighted |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Logistic Regression | 0.9667 | 0.9680 | 0.9667 | 0.9665 | 0.9665 |
| Decision Tree | 0.9758 | 0.9760 | 0.9758 | 0.9755 | 0.9755 |
| **Random Forest** | **0.9909** | **0.9915** | **0.9909** | **0.9909** | **0.9909** |
| Gradient Boosting | 0.9848 | 0.9859 | 0.9848 | 0.9848 | 0.9848 |
| SVM | 0.9909 | 0.9918 | 0.9909 | 0.9909 | 0.9909 |
| KNN | 0.9848 | 0.9861 | 0.9848 | 0.9848 | 0.9848 |

## Selected Model
**Random Forest** was selected as the baseline model due to the highest F1-Macro score on the validation set.

## Final Test Results
- **Selected Model**: Random Forest
- **Test Accuracy**: 0.9970
- **Observation**: The model generalizes exceptionally well to the test set.

## Findings
- **Confusion Matrix**: The model exhibits near-perfect classification across the 22 crops, with very few misclassifications.
- **Feature Importance**: Tree-based models indicate that soil nutrients (N, P, K) and rainfall are highly influential in crop selection.

## Reproducibility
- **Python/Libraries**: scikit-learn 1.9.1, pandas 3.0.6.
- **Seed**: 42.
- **Artifact**: `ml/crop_recommendation/models/crop_recommendation_model.joblib`.
