import pandas as pd
from sklearn.model_selection import train_test_split
from ml.crop_recommendation.config import RANDOM_SEED, SPLIT_RATIOS, TARGET_COL

def create_splits():
    df = pd.read_csv('data/raw/crop_recommendation/Crop_recommendation.csv')

    # First split: Train vs (Val + Test)
    train_df, temp_df = train_test_split(
        df,
        train_size=SPLIT_RATIOS['train'],
        random_state=RANDOM_SEED,
        stratify=df[TARGET_COL]
    )

    # Second split: Val vs Test (splitting the remaining 30% equally)
    val_df, test_df = train_test_split(
        temp_df,
        train_size=0.5,
        random_state=RANDOM_SEED,
        stratify=temp_df[TARGET_COL]
    )

    # Save splits
    train_df.to_csv('data/processed/crop_recommendation/splits/train.csv', index=False)
    val_df.to_csv('data/processed/crop_recommendation/splits/validation.csv', index=False)
    test_df.to_csv('data/processed/crop_recommendation/splits/test.csv', index=False)

    return len(train_df), len(val_df), len(test_df)

if __name__ == "__main__":
    t, v, te = create_splits()
    print(f"Splits created: Train={t}, Val={v}, Test={te}")
