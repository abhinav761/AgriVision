# Crop Recommendation Split Strategy

## Split Configuration
- **Ratios**: 70% Train, 15% Validation, 15% Test.
- **Random Seed**: 42.
- **Method**: Stratified split by `label` to ensure each of the 22 crops is equally represented in all sets.

## Preprocessing
- **Numerical Scaling**: `StandardScaler` applied to all 7 numerical features.
- **Leakage Prevention**: The scaler is fitted **only** on the training set and applied to validation and test sets.

## Reproducibility
- Split files are stored as CSVs in `data/processed/crop_recommendation/splits/`.
- The random seed and feature list are centralized in `ml/crop_recommendation/config.py`.
