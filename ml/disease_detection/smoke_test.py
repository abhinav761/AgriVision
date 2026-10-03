import torch
from ml.disease_detection.config import DEVICE, IMAGE_SIZE
from ml.disease_detection.dataset import PlantDiseaseDataset, get_transforms
from ml.disease_detection.model import get_model
from ml.disease_detection.utils import calculate_class_weights
from torch.utils.data import DataLoader

def run_smoke_test():
    print("Running Smoke Test for Plant Disease Pipeline...")

    # 1. Dataset Loading
    try:
        transform = get_transforms('train')
        dataset = PlantDiseaseDataset('data/processed/plant_disease/splits/train.csv', transform=transform)
        loader = DataLoader(dataset, batch_size=2, shuffle=True)
        images, labels = next(iter(loader))
        print("✅ Dataset loading and transforms: OK")
    except Exception as e:
        print(f"❌ Dataset loading failed: {e}")
        return

    # 2. Model Forward Pass
    try:
        model = get_model().to(DEVICE)
        outputs = model(images.to(DEVICE))
        print(f"✅ Model forward pass: OK (Output shape: {outputs.shape})")
    except Exception as e:
        print(f"❌ Model forward pass failed: {e}")
        return

    # 3. Class Weight Calculation
    try:
        weights, _ = calculate_class_weights('data/processed/plant_disease/splits/train.csv')
        print(f"✅ Class weight calculation: OK (Weights shape: {weights.shape})")
    except Exception as e:
        print(f"❌ Class weight calculation failed: {e}")
        return

    # 4. Backpropagation
    try:
        import torch.nn as nn
        import torch.optim as optim
        criterion = nn.CrossEntropyLoss(weight=weights)
        optimizer = optim.Adam(model.parameters(), lr=1e-4)

        outputs = model(images.to(DEVICE))
        loss = criterion(outputs, labels.to(DEVICE))
        loss.backward()
        optimizer.step()
        print("✅ Backpropagation and optimizer step: OK")
    except Exception as e:
        print(f"❌ Backpropagation failed: {e}")
        return

    print("\n🚀 Smoke Test PASSED. Infrastructure is ready for full training.")

if __name__ == "__main__":
    run_smoke_test()
