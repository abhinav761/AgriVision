# Dataset Documentation: AgriVision AI

This document details the datasets selected for the Plant Disease Detection and Crop Recommendation modules of the AgriVision AI system.

## 1. Disease Detection Dataset

### Selected Dataset: PlantVillage
The PlantVillage dataset is a widely recognized benchmark in agricultural computer vision, providing a curated collection of images for plant disease classification.

- **Dataset Name**: PlantVillage
- **Official/Source URL**: [PlantVillage (via arXiv)](https://arxiv.org/pdf/1511.08060), [Hugging Face](https://huggingface.co/datasets/mohanty/PlantVillage)
- **License**: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- **Number of Classes**: 38 categories (including healthy and diseased states)
- **Approximate Number of Images**: ~54,306
- **Plant Species Represented (14)**: Apple, Blueberry, Cherry, Corn, Grape, Orange, Peach, Bell Pepper, Potato, Raspberry, Soybean, Squash, Strawberry, Tomato.
- **Disease Categories**: 
    - **Fungal**: e.g., Early Blight, Late Blight, Powdery Mildew.
    - **Bacterial**: e.g., Bacterial Spot.
    - **Viral**: e.g., Tomato Yellow Leaf Curl Virus.
    - **Other**: Mites (Spider mites), Mold (oomycetes).
- **Image Characteristics**: Images taken against uniform grey or black backgrounds under controlled lighting at research stations. Available in RGB, grayscale, and segmented formats.
- **Known Limitations**: 
    - **Background Bias**: High risk of the model learning the background rather than the leaf features. Performance may drop on real-field images.
    - **Controlled Environment**: Does not capture the full environmental variance of real farms.
- **Academic Suitability**: Highly suitable; extensively cited in peer-reviewed literature.
- **Data Leakage Concerns**: Multiple images are often taken of the same physical leaf. Splitting must be done by `leaf_id` rather than randomly by image to avoid artificial accuracy inflation.

---

## 2. Crop Recommendation Dataset

### Selected Dataset: Crop Recommendation Dataset
A tabular dataset mapping soil and environmental parameters to the most suitable crop.

- **Dataset Name**: Crop Recommendation Dataset
- **Source URL**: [Kaggle](https://www.kaggle.com/datasets/eonyushi/crop-recommendation), [Hugging Face](https://huggingface.co/datasets/AbhinavManoj/Learning)
- **License**: Typically CC0 (Public Domain) or MIT
- **Number of Samples**: ~2,200 (standard version)
- **Input Features**: 
    - Nitrogen (N)
    - Phosphorus (P)
    - Potassium (K)
    - Temperature (°C)
    - Humidity (%)
    - pH
    - Rainfall (mm)
- **Target Classes**: 22 crop labels (e.g., Rice, Maize, Chickpea, Kidney Beans, Pomegranate, Banana, Mango, Cotton, etc.)
- **Missing Values**: Generally reported as clean with no missing values in standard versions.
- **Class Distribution**: Generally balanced across the 22 classes.
- **Known Limitations**: 
    - **Generalization**: Limited geographic representation; results may vary by region.
    - **Scope**: Lacks seasonal dynamics, soil texture, and historical yield data.
    - **Purpose**: Primarily for benchmarking/educational use.

---

## 3. Dataset Comparison & Analysis

| Feature | PlantVillage (Disease) | Crop Rec (Recommendation) |
| :--- | :--- | :--- |
| **Data Type** | Image (Computer Vision) | Tabular (Machine Learning) |
| **Size** | Large (~54k images) | Small (~2.2k rows) |
| **Complexity** | High (Deep Learning required) | Moderate (Classical ML sufficient) |
| **Real-world Gap** | High (Background bias) | Moderate (Regional bias) |

---

## 4. Data Quality Considerations
- **For Disease Detection**: We must implement a strategy to handle background bias, such as using the "segmented" version of PlantVillage or applying heavy data augmentation (random backgrounds) during training.
- **For Crop Recommendation**: Given the small sample size, cross-validation will be critical to ensure the model does not overfit to the specific samples provided.

## 5. Licensing
Both selected datasets are open-source (CC BY-SA 3.0 and CC0/MIT), allowing for academic use and distribution as part of this project.

## 6. Limitations
The primary limitation for both datasets is the "lab-to-field" gap. PlantVillage is captured in a lab-like setting, and the Crop Recommendation dataset is a simplified representation of soil chemistry.

## 7. Final Selection
- **Disease Detection**: PlantVillage (Standard benchmark, high quality labels).
- **Crop Recommendation**: Kaggle Crop Recommendation Dataset (Contains all required features: N, P, K, Temp, Humid, pH, Rain).
