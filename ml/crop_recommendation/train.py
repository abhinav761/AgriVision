import pandas as pd
import numpy as np
import joblib
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
from ml.crop_recommendation.config import FEATURE_COLS, TARGET_COL, RANDOM_SEED
from ml.crop_recommendation.models import get_baseline_models
from ml.crop_recommendation.preprocessing import build_preprocessing_pipeline

def evaluate_model(model, X_val, y_val):
    preds = model.predict(X_val)
    return {
        'Accuracy': accuracy_score(y_val, preds),
        'Precision': precision_score(y_val, preds, average='macro'),
        'Recall': recall_score(y_val, preds, average='macro'),
        'F1_Macro': f1_score(y_val, preds, average='macro'),
        'F1_Weighted': f1_score(y_val, preds, average='weighted')
    }

def run_baseline_comparison():
    # Load data
    train_df = pd.read_csv('data/processed/crop_recommendation/splits/train.csv')
    val_df = pd.read_csv('data/processed/crop_recommendation/splits/validation.csv')
    test_df = pd.read_csv('data/processed/crop_recommendation/splits/test.csv')

    X_train = train_df[FEATURE_COLS]
    y_train = train_df[TARGET_COL]
    X_val = val_df[FEATURE_COLS]
    y_val = val_df[TARGET_COL]
    X_test = test_df[FEATURE_COLS]
    y_test = test_df[TARGET_COL]

    # Preprocessing (Fit on Train, Transform Val/Test)
    preprocessor = build_preprocessing_pipeline()
    X_train_scaled = preprocessor.fit_transform(X_train)
    X_val_scaled = preprocessor.transform(X_val)
    X_test_scaled = preprocessor.transform(X_test)

    models = get_baseline_models()
    results = []

    for name, model in models.items():
        # Train
        model.fit(X_train_scaled, y_train)
        # Evaluate on Validation
        metrics = evaluate_model(model, X_val_scaled, y_val)
        metrics['Model'] = name
        results.append(metrics)

    results_df = pd.DataFrame(results).set_index('Model')
    results_df.to_csv('ml/crop_recommendation/results/model_comparison.csv')

    # Select best model based on F1_Macro on Validation set
    best_model_name = results_df['F1_Macro'].idxmax()
    best_model = models[best_model_name]

    # Re-fit the best model on Train + Val (or just Train for strictly clean test)
    # To be conservative, we use Train only, and evaluate on Test
    best_model.fit(X_train_scaled, y_train)

    # Final Test Evaluation
    test_metrics = evaluate_model(best_model, X_test_scaled, y_test)

    # Save Pipeline (Preprocessing + Model)
    from sklearn.pipeline import Pipeline
    final_pipeline = Pipeline([
        ('preprocessor', preprocessor),
        ('classifier', best_model)
    ])
    joblib.dump(final_pipeline, 'ml/crop_recommendation/models/crop_recommendation_model.joblib')

    # Confusion Matrix for selected model on Test set
    y_pred_test = final_pipeline.predict(X_test)
    cm = confusion_matrix(y_test, y_pred_test)
    plt.figure(figsize=(15, 12))
    sns.heatmap(cm, annot=True, fmt='d', xticklabels=sorted(y_test.unique()), yticklabels=sorted(y_test.unique()), cmap='Blues')
    plt.title(f"Final Test Confusion Matrix - {best_model_name}")
    plt.xlabel("Predicted")
    plt.ylabel("Actual")
    plt.savefig('data/eda/crop_recommendation/final_test_cm.png')
    plt.close()

    # Feature Importance (if applicable)
    if hasattr(best_model, 'feature_importances_'):
        importances = best_model.feature_importances_
        feat_imp = pd.Series(importances, index=FEATURE_COLS).sort_values(ascending=False)
        plt.figure(figsize=(10, 6))
        feat_imp.plot(kind='bar')
        plt.title(f"Feature Importance - {best_model_name}")
        plt.savefig('data/eda/crop_recommendation/feature_importance.png')
        plt.close()

    print(f"Best Model: {best_model_name}")
    print(f"Validation F1-Macro: {results_df.loc[best_model_name, 'F1_Macro']:.4f}")
    print(f"Test Accuracy: {test_metrics['Accuracy']:.4f}")

    return results_df, best_model_name, test_metrics

if __name__ == "__main__":
    run_baseline_comparison()
