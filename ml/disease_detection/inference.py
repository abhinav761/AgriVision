import torch
import torch.nn.functional as F
from PIL import Image
import numpy as np
import json
import os
from ml.disease_detection.config import DEVICE, IMAGE_SIZE
from ml.disease_detection.model import get_model

# Global model variable to allow for singleton loading in FastAPI
_MODEL = None
_MAPPING = None

def load_model(checkpoint_path='ml/disease_detection/checkpoints/best_model.pth'):
    """
    Loads the disease detection model and mapping into memory.
    """
    global _MODEL, _MAPPING
    if _MODEL is None:
        # 1. Load Mapping
        mapping_path = 'ml/disease_detection/results/class_mapping.json'
        with open(mapping_path, 'r') as f:
            _MAPPING = json.load(f)

        # 2. Load Model
        # The checkpoint already contains the trained weights; loading
        # ImageNet weights first is redundant and may trigger a network download.
        model = get_model(pretrained=False)
        model.load_state_dict(torch.load(checkpoint_path, map_location=DEVICE))
        model.to(DEVICE)
        model.eval()
        _MODEL = model

    return _MODEL, _MAPPING

def predict_disease_image(image, checkpoint_path='ml/disease_detection/checkpoints/best_model.pth'):
    """
    Inference function for plant disease detection using an Image object.
    Returns: (predicted_class_name, class_id, confidence, top_k_predictions)
    """
    # 1. Load Model & Mapping (Singleton)
    model, mapping = load_model(checkpoint_path)

    # 2. Preprocess Image
    # Ensure image is RGB
    if image.mode != 'RGB':
        image = image.convert('RGB')

    image = image.resize((IMAGE_SIZE, IMAGE_SIZE), Image.Resampling.BILINEAR)
    image_array = np.asarray(image, dtype=np.float32) / 255.0
    image_tensor = torch.from_numpy(image_array).permute(2, 0, 1)
    mean = torch.tensor([0.485, 0.456, 0.406], dtype=image_tensor.dtype)[:, None, None]
    std = torch.tensor([0.229, 0.224, 0.225], dtype=image_tensor.dtype)[:, None, None]
    image_tensor = ((image_tensor - mean) / std).unsqueeze(0).to(DEVICE)

    # 3. Predict
    with torch.no_grad():
        outputs = model(image_tensor)
        probabilities = F.softmax(outputs, dim=1)
        conf, preds = torch.max(probabilities, 1)

        # Top-K
        top_probs, top_indices = torch.topk(probabilities, k=3, dim=1)
        top_k = [
            {'class': mapping[str(int(idx))], 'confidence': float(prob)}
            for prob, idx in zip(top_probs[0], top_indices[0])
        ]

    class_id = int(preds[0])
    return mapping[str(class_id)], class_id, float(conf[0]), top_k

def predict_disease(image_path, checkpoint_path='ml/disease_detection/checkpoints/best_model.pth'):
    """
    Original path-based interface for backward compatibility.
    """
    with Image.open(image_path) as img:
        return predict_disease_image(img, checkpoint_path)

if __name__ == "__main__":
    print("Inference module initialized.")
