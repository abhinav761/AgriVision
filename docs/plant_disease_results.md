# Plant Disease ResNet18 Evaluation Results

## Experimental Setup

- **Dataset**: PlantVillage (`color/` subset)
- **Number of Classes**: 38
- **Split Sizes**: 
    - Train: 38,013
    - Validation: 8,146
    - Test: 8,146
- **Model**: ResNet18 (Pretrained on ImageNet)
- **Transfer Learning**: Yes, fine-tuned with a custom FC layer for 38 classes.
- **Input Resolution**: 224x224
- **Augmentations**: 
    - Train: Random horizontal flip, $\pm 15^\circ$ rotation, mild color jitter.
    - Val/Test: Center crop, ImageNet normalization.
- **Class-weight Strategy**: Class-weighted CrossEntropyLoss based on training set distribution.
- **Optimizer**: Adam (LR=1e-4, Weight Decay=1e-5).
- **Scheduler**: ReduceLROnPlateau (factor=0.1, patience=3).
- **Batch Size**: 16
- **Epochs**: 20
- **Device**: MPS (Apple Silicon)

## Results

| Metric | Value |
| :--- | :--- |
| **Test Accuracy** | 0.9975 |
| **Test Loss** | 0.0109 |
| **Macro Precision** | 0.9954 |
| **Macro Recall** | 0.9971 |
| **Macro F1** | 0.9961 |
| **Weighted F1** | 0.9976 |
| **Top-1 Accuracy** | 0.9975 |
| **Top-3 Accuracy** | 0.9999 |
| **Top-5 Accuracy** | 0.9999 |

## Per-Class Results

| Class | Precision | Recall | F1-Score | Support |
| :--- | :---: | :---: | :---: | :---: |
| Apple___Apple_scab | 1.00 | 1.00 | 1.00 | 94 |
| Apple___Black_rot | 1.00 | 1.00 | 1.00 | 93 |
| Apple___Cedar_apple_rust | 1.00 | 1.00 | 1.00 | 41 |
| Apple___healthy | 1.00 | 1.00 | 1.00 | 246 |
| Blueberry___healthy | 1.00 | 1.00 | 1.00 | 226 |
| Cherry_(including_sour)___Powdery_mildew | 1.00 | 1.00 | 1.00 | 158 |
| Cherry_(including_sour)___healthy | 1.00 | 1.00 | 1.00 | 128 |
| Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot | 0.88 | 0.99 | 0.93 | 77 |
| Corn_(maize)___Common_rust_ | 1.00 | 0.99 | 1.00 | 179 |
| Corn_(maize)___Northern_Leaf_Blight | 0.99 | 0.94 | 0.97 | 147 |
| Corn_(maize)___healthy | 1.00 | 1.00 | 1.00 | 174 |
| Grape___Black_rot | 1.00 | 1.00 | 1.00 | 177 |
| Grape___Esca_(Black_Measles) | 1.00 | 1.00 | 1.00 | 207 |
| Grape___Leaf_blight_(Isariopsis_Leaf_Spot) | 1.00 | 1.00 | 1.00 | 162 |
| Grape___healthy | 1.00 | 1.00 | 1.00 | 64 |
| Orange___Haunglongbing_(Citrus_greening) | 1.00 | 1.00 | 1.00 | 826 |
| Peach___Bacterial_spot | 1.00 | 1.00 | 1.00 | 344 |
| Peach___healthy | 0.98 | 1.00 | 0.99 | 54 |
| Pepper,_bell___Bacterial_spot | 1.00 | 1.00 | 1.00 | 150 |
| Pepper,_bell___healthy | 1.00 | 1.00 | 1.00 | 222 |
| Potato___Early_blight | 0.99 | 1.00 | 1.00 | 150 |
| Potato___Late_blight | 1.00 | 1.00 | 1.00 | 150 |
| Potato___healthy | 1.00 | 1.00 | 1.00 | 23 |
| Raspberry___healthy | 1.00 | 1.00 | 1.00 | 55 |
| Soybean___healthy | 1.00 | 1.00 | 1.00 | 764 |
| Squash___Powdery_mildew | 1.00 | 1.00 | 1.00 | 275 |
| Strawberry___Leaf_scorch | 1.00 | 1.00 | 1.00 | 167 |
| Strawberry___healthy | 1.00 | 1.00 | 1.00 | 68 |
| Tomato___Bacterial_spot | 1.00 | 0.99 | 1.00 | 319 |
| Tomato___Early_blight | 0.99 | 1.00 | 0.99 | 150 |
| Tomato___Late_blight | 0.99 | 1.00 | 0.99 | 287 |
| Tomato___Leaf_Mold | 1.00 | 1.00 | 1.00 | 143 |
| Tomato___Septoria_leaf_spot | 1.00 | 1.00 | 1.00 | 265 |
| Tomato___Spider_mites Two-spotted_spider_mite | 1.00 | 1.00 | 1.00 | 252 |
| Tomato___Target_Spot | 1.00 | 0.99 | 0.99 | 211 |
| Tomato___Tomato_Yellow_Leaf_Curl_Virus | 1.00 | 1.00 | 1.00 | 803 |
| Tomato___Tomato_mosaic_virus | 1.00 | 1.00 | 1.00 | 56 |
| Tomato___healthy | 1.00 | 1.00 | 1.00 | 239 |

## Confusion Matrix Analysis

The model demonstrates exceptional performance across almost all classes. 

- **High Performance**: Most classes achieve a perfect or near-perfect F1-score.
- **Lowest F1**: The lowest F1-score was observed for `Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot` (F1: 0.93), followed by `Corn_(maize)___Northern_Leaf_Blight` (F1: 0.97).
- **Error Patterns**: Errors are concentrated within the Corn species. Specifically, `Cercospora_leaf_spot` shows a lower precision (0.88), suggesting some other classes are being misclassified as this disease.
- **Hypothesis**: The visual similarity between various corn leaf spots and blights likely contributes to these errors.

## Training Behaviour

- **Convergence**: The model converged rapidly. By epoch 20, training loss reached 0.0032 and validation loss 0.0100.
- **Overfitting**: The gap between training accuracy (0.9994) and validation accuracy (0.9980) is minimal, indicating very little overfitting.
- **Learning Rate**: The learning rate was reduced from 1e-4 to 1e-5 at epoch 14, which coincided with a further refinement in validation metrics.
- **Stability**: Validation F1 showed a steady upward trend with minor fluctuations, ending at 0.9970.

## Limitations

- **Image-Level Evaluation**: Evaluation was performed on individual images. Since the dataset lacks unique specimen identifiers, it is possible that images of the same leaf appear in both training and test sets.
- **Specimen Leakage**: Due to the limitation above, the test results should be interpreted as a measure of image-level recognition rather than true unseen-specimen generalization.
- **Background Bias**: Images were captured in laboratory-style settings with uniform backgrounds. Performance may drop significantly when applied to real-world field images with complex backgrounds.
- **Domain Gap**: The high accuracy reflects the consistency of the PlantVillage dataset, which does not capture the full variance of real-world agricultural conditions.

## Reproducibility

- **Random Seed**: 42
- **Checkpoint Used**: `ml/disease_detection/checkpoints/best_model.pth`
- **Manifest Path**: `data/processed/plant_disease/splits/test.csv`
- **Evaluation Command**: `python3 -m ml.disease_detection.evaluate --set test`
