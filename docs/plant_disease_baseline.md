# Plant Disease Baseline Report (Infrastructure Phase)

## Dataset
- **Primary Subset**: `color/` (54,305 images).
- **Classes**: 38 categories across 14 plant species.
- **Dimensions**: 256x256 (Resized to 224x224 for model).

## Dataset Limitations
- **Background Bias**: Images taken against uniform backgrounds.
- **Leakage**: No reliable `leaf_id` found; evaluation is image-level.

## Split Strategy
- **Ratios**: 70% Train, 15% Validation, 15% Test.
- **Method**: Stratified split by class.
- **Reproducibility**: Fixed random seed (42).

## Preprocessing & Augmentation
- **Training**: RGB conversion, resize to 224x224, random horizontal flip, $\pm 15^\circ$ rotation, mild color jitter, ImageNet normalization.
- **Validation/Test**: RGB conversion, resize to 224x224, center crop, ImageNet normalization.

## Model Architecture
- **Baseline**: ResNet18 (Pretrained on ImageNet).
- **Modification**: Final fully connected layer replaced to output 38 classes.

## Class Imbalance Strategy
- **Method**: Class-weighted CrossEntropyLoss.
- **Calculation**: Weights derived from training set sample counts ($\text{weight} = \frac{\text{total}}{\text{num\_classes} \times \text{class\_count}}$).

## Training Configuration
- **Optimizer**: Adam (LR=1e-4, Weight Decay=1e-5).
- **Scheduler**: ReduceLROnPlateau (patience=3).
- **Early Stopping**: Patience of 5 epochs.
- **Metrics**: Training/Val Loss, Accuracy, Macro F1.

## Reproducibility
- **Random Seed**: 42.
- **Device**: Configured for CUDA/MPS/CPU.
- **Checkpointing**: Best and last models saved in `ml/disease_detection/checkpoints/`.

## Limitations
- This setup is for baseline experiments. 
- Performance may not translate to real-world field images due to the PlantVillage background bias.
