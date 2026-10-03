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
            
            if i % 10 == 0 and phase == 'train':
                print(f"Batch {i}/{len(loader)} - Loss: {loss.item():.4f}")

    epoch_loss = running_loss / len(loader.dataset)
    epoch_acc = running_corrects.float() / len(loader.dataset)
    macro_f1 = f1_score(all_labels, all_preds, average='macro')

    return epoch_loss, epoch_acc.item(), macro_f1

def run_training():
    print(f"Starting training on {DEVICE}...")
    # 1. Setup Data
    train_transform = get_transforms('train')
    val_transform = get_transforms('val')

    print("Loading datasets...")
    train_dataset = PlantDiseaseDataset('data/processed/plant_disease/splits/train.csv', transform=train_transform)
    val_dataset = PlantDiseaseDataset('data/processed/plant_disease/splits/validation.csv', transform=val_transform)

    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=NUM_WORKERS)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=NUM_WORKERS)
    print(f"Datasets loaded. Train size: {len(train_dataset)}, Val size: {len(val_dataset)}")

    # 2. Model & Loss
    print("Initializing model...")
    model = get_model().to(DEVICE)

    # Class Weights for Imbalance
    weights, counts = calculate_class_weights('data/processed/plant_disease/splits/train.csv')
    criterion = nn.CrossEntropyLoss(weight=weights)

    # 3. Optimizer & Scheduler
    optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE, weight_decay=WEIGHT_DECAY)
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='max', factor=0.1, patience=3)

    # 4. Training Loop
    best_val_f1 = 0.0
    history = []

    for epoch in range(NUM_EPOCHS):
        print(f"\nEpoch {epoch+1}/{NUM_EPOCHS}")
        train_loss, train_acc, _ = train_one_epoch(model, train_loader, criterion, optimizer, DEVICE, 'train')
        val_loss, val_acc, val_f1 = train_one_epoch(model, val_loader, criterion, optimizer, DEVICE, 'val')

        history.append({
            'epoch': epoch + 1,
            'train_loss': train_loss,
            'train_accuracy': train_acc,
            'val_loss': val_loss,
            'val_accuracy': val_acc,
            'val_macro_f1': val_f1,
            'learning_rate': optimizer.param_groups[0]['lr']
        })

        print(f"Epoch {epoch+1} Results | Train Loss: {train_loss:.4f} Acc: {train_acc:.4f} | Val Loss: {val_loss:.4f} Acc: {val_acc:.4f} F1: {val_f1:.4f}")

        scheduler.step(val_f1)

        if val_f1 > best_val_f1:
            best_val_f1 = val_f1
            torch.save(model.state_dict(), os.path.join(CHECKPOINT_DIR, 'best_model.pth'))
            print("Saved best model!")

    # Save history
    df_history = pd.DataFrame(history)
    df_history.to_csv(os.path.join(OUTPUT_DIR, 'training_history.csv'), index=False)
    torch.save(model.state_dict(), os.path.join(CHECKPOINT_DIR, 'last_model.pth'))

    # Plot results
    plot_metrics(df_history)
    print("Training complete. Results saved.")

    return best_val_f1

def plot_metrics(df):
    metrics = ['train_loss', 'val_loss', 'train_accuracy', 'val_accuracy', 'val_macro_f1']
    for m in metrics:
        plt.figure()
        plt.plot(df['epoch'], df[m])
        plt.title(f"{m} vs Epoch")
        plt.xlabel("Epoch")
        plt.ylabel(m)
        plt.savefig(os.path.join(OUTPUT_DIR, f"{m}.png"))
        plt.close()

if __name__ == "__main__":
    torch.manual_seed(RANDOM_SEED)
    run_training()
