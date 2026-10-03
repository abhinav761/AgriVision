import pandas as pd
from ml.crop_recommendation.config import TARGET_COL

def validate_splits():
    train = pd.read_csv('data/processed/crop_recommendation/splits/train.csv')
    val = pd.read_csv('data/processed/crop_recommendation/splits/validation.csv')
    test = pd.read_csv('data/processed/crop_recommendation/splits/test.csv')

    # 1. Valid rows
    assert not train.empty and not val.empty and not test.empty, "Empty split found"

    # 2. No overlaps
    # Since we saved with index=False, we cannot use DataFrame index.
    # We must check for row content duplication across splits.
    combined = pd.concat([train, val, test])
    assert len(combined) == len(combined.drop_duplicates()), "Overlap found between splits"

    # 3. All 22 classes represented
    all_labels = set(pd.concat([train, val, test])[TARGET_COL])
    assert len(all_labels) == 22, f"Not all classes present: {len(all_labels)}"

    # 4. Class distribution (stratification check)
    # Since each class has 100 total: Train(70), Val(15), Test(15)
    for label in all_labels:
        assert len(train[train[TARGET_COL] == label]) == 70, f"Class {label} not stratified in train"
        assert len(val[val[TARGET_COL] == label]) == 15, f"Class {label} not stratified in val"
        assert len(test[test[TARGET_COL] == label]) == 15, f"Class {label} not stratified in test"

    print("Crop Recommendation splits validated successfully.")

if __name__ == "__main__":
    validate_splits()
