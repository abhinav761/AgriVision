# Crop Recommendation EDA Findings

## Dataset Overview
- **File**: `data/raw/crop_recommendation/Crop_recommendation.csv`
- **Total Samples**: 2,200
- **Total Columns**: 8 (7 features, 1 target)
- **Target Classes**: 22 (Balanced: 100 samples each)

## Feature Analysis
The dataset contains the following features:
- **Nitrogen (N)**: int64
- **Phosphorus (P)**: int64
- **Potassium (K)**: int64
- **Temperature**: float64
- **Humidity**: float64
- **ph**: float64
- **Rainfall**: float64
- **label**: str (Target crop)

### Descriptive Statistics
| Feature | Min | Max | Mean | Median | Std |
| :--- | :--- | :--- | :--- | :--- | :--- |
| N | 0 | 140 | 50.55 | 37 | 36.92 |
| P | 5 | 145 | 53.36 | 51 | 32.99 |
| K | 19 | 205 | 46.25 | 48 | 33.11 |
| Temp | 15.0 | 44.0 | 24.38 | 24.3 | 4.63 |
| Humid | 15.0 | 99.0 | 66.42 | 66.0 | 14.15 |
| pH | 3.5 | 9.9 | 6.47 | 6.42 | 0.77 |
| Rain | 20.2 | 298.6 | 103.46 | 94.9 | 54.96 |

## Quality Analysis
- **Missing Values**: None.
- **Duplicates**: None.
- **Outliers**: Visual inspection via boxplots shows a reasonable distribution, though rainfall has a wide range (20mm to 298mm).
- **Class Balance**: Perfectly balanced (exactly 100 samples per class).

## Summary
The Crop Recommendation dataset is high-quality, clean, and perfectly balanced, making it ideal for training classical ML models.
