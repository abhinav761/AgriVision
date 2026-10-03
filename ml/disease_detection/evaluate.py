import torch
import torch.nn as nn
import numpy as np
import pandas as pd
import joblib
import json
import os
import argparse
from PIL import Image
from torch.utils.data import DataLoader
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score,
    precision_recall_fscore_support,
    f1_score
)
import matplotlib.pyplot as plt
import seaborn as sns

from ml.disease_detection.config import DEVICE, IMAGE_SIZE
from ml.disease_detection.dataset import PlantDiseaseDataset, get_transforms
from ml.disease_detection.model import get_model
from ml.disease_detection.utils import calculate_class_weights

def save_class_mapping():
    # Generate mapping from manifest
    df = pd.read_csv('data/processed/plant_disease/splits/train.csv')
    mapping = df[['class_id', 'class_name']].drop_duplicates().sort_values('class_id').to_dict('records')
    mapping_dict = {int(item['class_id']): item['class_name'] for item in mapping}
    with open('ml/disease_detection/results/class_mapping.json', 'w') as f:
        json.dump(mapping_dict, f)
    return mapping_dict

def top_k_accuracy(outputs, targets, k=1):
    """Returns the accuracy for the top-k predictions"""
    with torch.no_grad():
        _, pred = outputs.topk(k, 1, True, True)
        pred = pred.t()
        correct = pred.eq(targets.view(1, -1).expand_as(pred))
        return correct.sum().item()

def evaluate_on_set(set_name='val'):
    print(f"Evaluating on {set_name} set...")

    # 1. Load data
    manifest = f'data/processed/plant_disease/splits/{set_name}.csv'
    transform = get_transforms('val')
    dataset = PlantDiseaseDataset(manifest, transform=transform)
    loader = DataLoader(dataset, batch_size=32, shuffle=False)

    # 2. Load Model
    model = get_model()
    model.load_state_dict(torch.load('ml/disease_detection/checkpoints/best_model.pth', map_location=DEVICE))
    model.to(DEVICE)
    model.eval()

    # Class Weights for Loss Calculation
    weights, _ = calculate_class_weights('data/processed/plant_disease/splits/train.csv')
    criterion = nn.CrossEntropyLoss(weight=weights.to(DEVICE))

    # 3. Inference
    all_preds = []
    all_labels = []
    all_probs = []
    total_loss = 0.0

    top1_correct = 0
    top3_correct = 0
    top5_correct = 0
    total_samples = 0

    with torch.no_grad():
        for images, labels in loader:
            images, labels = images.to(DEVICE), labels.to(DEVICE)
            outputs = model(images)

            # Loss
            loss = criterion(outputs, labels)
            total_loss += loss.item() * images.size(0)

            # Top-k Accuracies
            top1_correct += top_k_accuracy(outputs, labels, k=1)
            top3_correct += top_k_accuracy(outputs, labels, k=3)
            top5_correct += top_k_accuracy(outputs, labels, k=5)

            _, preds = torch.max(outputs, 1)
            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
            all_probs.extend(torch.softmax(outputs, dim=1).cpu().numpy())

            total_samples += labels.size(0)

    # 4. Metrics Calculation
    mapping = save_class_mapping()
    class_names = [mapping[i] for i in range(len(mapping))]

    # Standard Metrics
    precision, recall, f1, support = precision_recall_fscore_support(all_labels, all_preds, average=None)
    macro_prec, macro_rec, macro_f1, _ = precision_recall_fscore_support(all_labels, all_preds, average='macro')
    weighted_f1 = f1_score(all_labels, all_preds, average='weighted')
    acc = accuracy_score(all_labels, all_preds)

    # Compile Per-Class Results
    per_class = {}
    for i in range(len(class_names)):
        per_class[class_names[i]] = {
            'precision': float(precision[i]),
            'recall': float(recall[i]),
            'f1': float(f1[i]),
            'support': int(support[i])
        }

    metrics = {
        'test_loss': total_loss / total_samples,
        'accuracy': float(acc),
        'top1_accuracy': top1_correct / total_samples,
        'top3_accuracy': top3_correct / total_samples,
        'top5_accuracy': top5_correct / total_samples,
        'macro_precision': float(macro_prec),
        'macro_recall': float(macro_rec),
        'macro_f1': float(macro_f1),
        'weighted_f1': float(weighted_f1),
        'per_class': per_class
    }

    # Save metrics
    with open(f'ml/disease_detection/results/metrics_{set_name}.json', 'w') as f:
        json.dump(metrics, f, indent=4)

    # Classification Report (text)
    report_text = classification_report(all_labels, all_preds, target_names=class_names)
    with open(f'ml/disease_detection/results/classification_report_{set_name}.txt', 'w') as f:
        f.write(report_text)

    # Confusion Matrix
    cm = confusion_matrix(all_labels, all_preds)
    plt.figure(figsize=(25, 25))
    sns.heatmap(cm, annot=False, cmap='Blues',
                xticklabels=class_names,
                yticklabels=class_names)
    plt.title(f"Confusion Matrix - {set_name}")
    plt.xlabel("Predicted")
    plt.ylabel("Actual")
    plt.savefig(f'ml/disease_detection/results/confusion_matrix_{set_name}.png', bbox_inches='tight')
    plt.close()

    print(f"\nResults for {set_name}:")
    print(f"Accuracy: {acc:.4f}")
    print(f"Macro F1: {macro_f1:.4f}")
    print(f"Top-1 Acc: {top1_correct/total_samples:.4f}")
    print(f"Top-3 Acc: {top3_correct/total_samples:.4f}")
    print(f"Top-5 Acc: {top5_correct/total_samples:.4f}")
    print(f"Test Loss: {total_loss/total_samples:.4f}")

    return metrics

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument('--set', type=str, default='val', choices=['val', 'test'], help='Dataset split to evaluate')
    args = parser.parse_args()

    evaluate_on_set(args.set)
