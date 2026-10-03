import joblib
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from ml.crop_recommendation.config import RANDOM_SEED

def get_baseline_models():
    """Returns a dictionary of baseline models with sensible hyperparameters."""
    return {
        'LogisticRegression': LogisticRegression(
            max_iter=1000,
            random_state=RANDOM_SEED
        ),
        'DecisionTree': DecisionTreeClassifier(
            random_state=RANDOM_SEED
        ),
        'RandomForest': RandomForestClassifier(
            n_estimators=100,
            random_state=RANDOM_SEED
        ),
        'GradientBoosting': GradientBoostingClassifier(
            random_state=RANDOM_SEED
        ),
        'SVM': SVC(
            probability=True,
            random_state=RANDOM_SEED
        ),
        'KNN': KNeighborsClassifier()
    }
