import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
import pandas as pd
import numpy as np
import os
import json
import matplotlib.pyplot as plt
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, f1_score

from ml.disease_detection.config import (
    DEVICE, RANDOM_SEED, BATCH_SIZE, NUM_EPOCHS,
    LEARNING_RATE, WEIGHT_DECAY, NUM_WORKERS,
    CHECKPOINT_DIR, OUTPUT_DIR
)
from ml.disease_detection.dataset import PlantDiseaseDataset, get_transforms
from ml.disease_detection.model import get_model
from ml.disease_detection.utils import calculate_class_weights

def train_one_epoch(model, loader, criterion, optimizer, device, phase='train'):
    if phase == 'train':
        model.train()
    else:
        model.eval()

    running_loss = 0.0
    running_corrects = 0
    all_preds = []
    all_labels = []

    with torch.set_grad_enabled(phase == 'train'):
        for i, (images, labels) in enumerate(loader):
            images, labels = images.to(device), labels.to(device)

            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)

            if phase == 'train':
                loss.backward()
                optimizer.step()

            _, preds = torch.max(outputs, 1)
            running_loss += loss.item() * images.size(0)
            running_corrects += torch.sum(preds == labels.data)

            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
            
            if i % 1 == 0 and phase == 'train':
                print(f"Batch {i}/{len(loader)} - Loss: {loss.item():.4f}")

    epoch_loss = running_loss / len(loader.dataset)
    epoch_acc = running_corrects.double() / len(loader.dataset)
    macro_f1 = f1_score(all_labels, all_preds, average='macro')

    return epoch_loss, epoch_acc.item(), macro_f1

def run_training():
    print(f"Starting test training on {DEVICE}...")
    # 1. Setup Data
    train_transform = get_transforms('train')
    val_transform = get_transforms('val')

    # Use only a small subset of the data for the test
    df_train = pd.read_csv('data/processed/plant_disease/splits/train.csv').head(100)
    df_train.to_csv('data/processed/plant_disease/splits/train_subset.csv', index=False)
    
    df_val = pd.read_csv('data/processed/plant_disease/splits/validation.csv').head(50)
    df_val.to_csv('data/processed/plant_disease/splits/validation_subset.csv', index=False)

    train_dataset = PlantDiseaseDataset('data/processed/plant_disease/splits/train_subset.csv', transform=train_transform)
    val_dataset = PlantDiseaseDataset('data/processed/plant_disease/splits/validation_subset.csv', transform=val_transform)

    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)
    print(f"Datasets loaded. Train size: {len(train_dataset)}, Val size: {len(val_dataset)}")

    # 2. Model & Loss
    model = get_model().to(DEVICE)
    weights, counts = calculate_class_weights('data/processed/plant_disease/splits/train_subset.csv')
    criterion = nn.CrossEntropyLoss(weight=weights)

    # 3. Optimizer & Scheduler
    optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE, weight_decay=WEIGHT_DECAY)
    
    # 4. Training Loop (1 Epoch)
    print("Running 1 epoch...")
    train_loss, train_acc, _ = train_one_epoch(model, train_loader, criterion, optimizer, DEVICE, 'train')
    val_loss, val_acc, val_f1 = train_one_epoch(model, val_loader, criterion, optimizer, DEVICE, 'val')
    print(f"Done! Train Loss: {train_loss:.4f}, Val Acc: {val_acc:.4f}")

if __name__ == "__main__":
    run_training()
