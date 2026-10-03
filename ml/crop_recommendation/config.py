# Crop Recommendation Configuration
RANDOM_SEED = 42
SPLIT_RATIOS = {
    'train': 0.70,
    'val': 0.15,
    'test': 0.15
}
FEATURE_COLS = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
TARGET_COL = 'label'
