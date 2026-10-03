import torch
import torch.nn as nn
from torchvision import models
from torch.utils.data import DataLoader, TensorDataset

print("Starting minimal train...")
device = torch.device('mps' if torch.backends.mps.is_available() else 'cpu')
print(f"Using device: {device}")

# Minimal model
model = models.resnet18(pretrained=False)
model.fc = nn.Linear(model.fc.in_features, 38)
model.to(device)

# Minimal data
x = torch.randn(32, 3, 224, 224).to(device)
y = torch.randint(0, 38, (32,)).to(device)
dataset = TensorDataset(x, y)
loader = DataLoader(dataset, batch_size=32)

criterion = nn.CrossEntropyLoss()
optimizer = torch.optim.Adam(model.parameters(), lr=1e-4)

print("Starting 1 epoch...")
model.train()
for i, (img, label) in enumerate(loader):
    optimizer.zero_grad()
    out = model(img)
    loss = criterion(out, label)
    loss.backward()
    optimizer.step()
    print(f"Batch {i} loss: {loss.item():.4f}")

print("Minimal train complete!")
