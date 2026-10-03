import torch
import numpy as np
import pandas as pd
from ml.disease_detection.config import DEVICE

def calculate_class_weights(train_manifest_path):
    """
    Calculates class weights based on the training set to handle imbalance.
    Formula: weight = total_samples / (num_classes * class_samples)
    """
    df = pd.read_csv(train_manifest_path)
    class_counts = df['class_id'].value_counts().sort_index()
    total_samples = len(df)
    num_classes = len(class_counts)

    # Calculate weights
    weights = total_samples / (num_classes * class_counts.values)

    # Convert to torch tensor
    weights_tensor = torch.FloatTensor(weights).to(DEVICE)

    return weights_tensor, class_counts.to_dict()
