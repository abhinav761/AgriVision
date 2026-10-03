# Plant Disease EDA Findings

## Dataset Overview
- **Primary Subset**: `color/`
- **Total Images**: 54,305
- **Total Classes**: 38
- **Image Format**: JPEG
- **Image Dimensions**: 256x256 (Consistent)
- **Corrupted Images**: 0

## Class Distribution & Balance
The dataset exhibits significant class imbalance.

- **Majority Classes**:
    - `Orange___Haunglongbing`: 5,507 images
    - `Tomato___Tomato_Yellow_Leaf_Curl_Virus`: 5,357 images
    - `Soybean___healthy`: 5,090 images
- **Minority Classes**:
    - `Potato___healthy`: 152 images
    - `Apple___Cedar_apple_rust`: 275 images
    - `Peach___healthy`: 360 images

**Imbalance Ratio**: The largest class is ~36x larger than the smallest class. This will require strategic handling (e.g., weighted loss or oversampling) during model training.

## Plant Species Distribution
Images cover 14 plant species, with Tomato being the most heavily represented in terms of class variety.

## Data Grouping & Leakage
- **Available Information**: The current folder structure provides class-level grouping.
- **Grouping Note**: There is no explicit `leaf_id` or specimen metadata provided in the folder names or file names in the `color/` directory. 
- **Leakage Risk**: As noted in `docs/datasets.md`, many images are of the same leaf. Without explicit `leaf_id` metadata, a random split may lead to data leakage. We will need to investigate if the file naming convention contains hidden grouping indices.

## Summary
The dataset is clean in terms of file integrity and has consistent dimensions, but suffers from heavy class imbalance.
