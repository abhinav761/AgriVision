import os
import pandas as pd
from sklearn.model_selection import train_test_split
from ml.disease_detection.config import RANDOM_SEED, SPLIT_RATIOS

def get_dataset_manifest():
    data_dir = 'data/raw/plant_disease/color/'
    classes = sorted([d for d in os.listdir(data_dir) if os.path.isdir(os.path.join(data_dir, d))])

    manifest = []
    for class_name in classes:
        class_id = classes.index(class_name)
        cls_path = os.path.join(data_dir, class_name)
        images = [f for f in os.listdir(cls_path) if f.lower().endswith(('.png', '.jpg', '.jpeg'))]

        # Extract plant and disease from class name (Format: Plant___Disease)
        parts = class_name.split('___')
        plant = parts[0]
        disease = parts[1] if len(parts) > 1 else 'healthy'

        for img in images:
            manifest.append({
                'filepath': os.path.join(cls_path, img),
                'class_name': class_name,
                'class_id': class_id,
                'plant': plant,
                'disease': disease
            })
    return pd.DataFrame(manifest)

def create_splits():
    df = get_dataset_manifest()

    # Stratified split by class_id
    train_df, temp_df = train_test_split(
        df,
        train_size=SPLIT_RATIOS['train'],
        random_state=RANDOM_SEED,
        stratify=df['class_id']
    )

    val_df, test_df = train_test_split(
        temp_df,
        train_size=0.5,
        random_state=RANDOM_SEED,
        stratify=temp_df['class_id']
    )

    # Save splits
    train_df.to_csv('data/processed/plant_disease/splits/train.csv', index=False)
    val_df.to_csv('data/processed/plant_disease/splits/validation.csv', index=False)
    test_df.to_csv('data/processed/plant_disease/splits/test.csv', index=False)

    return len(train_df), len(val_df), len(test_df)

if __name__ == "__main__":
    t, v, te = create_splits()
    print(f"Splits created: Train={t}, Val={v}, Test={te}")
