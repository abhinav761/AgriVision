import torch
from torch.utils.data import Dataset
from PIL import Image
import pandas as pd
from torchvision import transforms
from ml.disease_detection.config import IMAGE_SIZE

class PlantDiseaseDataset(Dataset):
    def __init__(self, manifest_path, transform=None):
        """
        PyTorch Dataset for PlantVillage.
        Args:
            manifest_path (str): Path to the CSV manifest (train/val/test).
            transform (callable, optional): Transformations to apply to images.
        """
        self.df = pd.read_csv(manifest_path)
        self.transform = transform

    def __len__(self):
        return len(self.df)

    def __getitem__(self, idx):
        img_path = self.df.iloc[idx]['filepath']
        label = self.df.iloc[idx]['class_id']

        # 1. Load image
        image = Image.open(img_path).convert('RGB')

        # 2. Apply transforms
        if self.transform:
            image = self.transform(image)

        return image, label

def get_transforms(phase='train'):
    """
    Returns appropriate transforms for training or validation/test.
    """
    # ImageNet normalization
    norm = transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )

    if phase == 'train':
        return transforms.Compose([
            transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
            transforms.RandomHorizontalFlip(),
            transforms.RandomRotation(15),
            transforms.ColorJitter(brightness=0.1, contrast=0.1, saturation=0.1, hue=0.05),
            transforms.ToTensor(),
            norm
        ])
    else:
        # Validation and Test: Deterministic
        return transforms.Compose([
            transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
            transforms.CenterCrop(IMAGE_SIZE),
            transforms.ToTensor(),
            norm
        ])
