import torch
from torch.utils.data import DataLoader

# General settings
RANDOM_SEED = 42
IMAGE_SIZE = 224
BATCH_SIZE = 16
NUM_EPOCHS = 20
LEARNING_RATE = 1e-4
WEIGHT_DECAY = 1e-5
NUM_WORKERS = 0

# Model settings
MODEL_NAME = 'resnet18'
NUM_CLASSES = 38

# Training Settings
EARLY_STOPPING_PATIENCE = 5
CHECKPOINT_DIR = 'ml/disease_detection/checkpoints/'
OUTPUT_DIR = 'ml/disease_detection/results/'

# Device detection
def get_device():
    if torch.cuda.is_available():
        return torch.device('cuda')
    elif torch.backends.mps.is_available():
        return torch.device('mps')
    else:
        return torch.device('cpu')

DEVICE = get_device()
