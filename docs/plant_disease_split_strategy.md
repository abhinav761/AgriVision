# Plant Disease Split Strategy

## Split Configuration
- **Ratios**: 70% Train, 15% Validation, 15% Test.
- **Random Seed**: 42.
- **Method**: Stratified image-level split by `class_id`.

## Specimen Leakage Limitation
- **Observation**: No reliable `leaf_id` or specimen identifier was found in the filenames or directory structure.
- **Impact**: Since multiple images often exist for a single leaf, there is a high risk of specimen-level leakage (the same leaf appearing in both training and test sets).
- **Conclusion**: Evaluation is performed at the **image level**. This is a limitation of the available dataset structure.

## Class Imbalance
- **Status**: Extreme imbalance (Ratio ~36:1).
- **Strategy**: Class-weighted loss will be used during training rather than physical oversampling to avoid overfitting on minority classes.

## Preprocessing
- **Primary Subset**: `color/`.
- ** pipeline**:
    - **All**: RGB conversion, resize to 224x224, normalization.
    - **Train only**: Horizontal flip, small rotation, mild color jitter.

## Reproducibility
- Manifests are stored in `data/processed/plant_disease/splits/`.
- Fixed seed used for all splitting operations.
