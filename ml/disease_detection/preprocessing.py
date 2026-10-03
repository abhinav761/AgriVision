import torch
import numpy as np
from ml.disease_detection.config import RANDOM_SEED

def get_class_weights():
    # These should be based on ACTUAL counts from the EDA
    # Actual counts from previous session:
    # Max: 5507, Min: 152
    # Weight = total_samples / (num_classes * class_samples)

    # In a real scenario, we'd load the split manifest and calculate these dynamically.
    # For now, we define the logic that the training script will use.
    pass

def get_preprocessing_config():
    return {
        'input_size': (224, 224), # Standard for many pretrained models like ResNet/EfficientNet
        'normalization': {
            'mean': [0.485, 0.456, 0.406],
            'std': [0.229, 0.224, 0.225]
        },
        'augmentations': {
            'train': ['HorizontalFlip', 'RandomRotation(15)', 'ColorJitter'],
            'val_test': ['Resize', 'CenterCrop', 'Normalize']
        }
    }

if __name__ == "__main__":
    print("Preprocessing and weighting configs initialized.")
