import sys
import json
import time
import traceback
import numpy as np
import pandas as pd

def send_event(event):
    print(json.dumps(event), flush=True)

def main():
    if len(sys.argv) != 4:
        send_event({"error": "Usage: train_model.py <dataset_path> <model_name> <learning_type>"})
        sys.exit(1)

    dataset_path = sys.argv[1]
    model_name = sys.argv[2]
    learning_type = sys.argv[3]

    try:
        df = pd.read_csv(dataset_path)
    except Exception as e:
        send_event({"error": f"Failed to load dataset: {str(e)}"})
        sys.exit(1)

    # Basic sanity checks
    if df.empty:
        send_event({"error": "Dataset is empty"})
        sys.exit(1)

    # Training simulation and logic
    try:
        if learning_type == "Supervised":
            from sklearn.model_selection import train_test_split
            from sklearn.metrics import accuracy_score, confusion_matrix, roc_auc_score
            from sklearn.ensemble import RandomForestClassifier
            from sklearn.linear_model import LogisticRegression
            from sklearn.svm import SVC
            from sklearn.tree import DecisionTreeClassifier

            target_col = None
            for col in df.columns:
                if df[col].nunique() < df.shape[0] / 10:
                    target_col = col
                    break
            if not target_col:
                target_col = df.columns[-1]

            X = df.drop(columns=[target_col])
            y = df[target_col]

            # Encode categorical if any
            X = pd.get_dummies(X)
            if y.dtype == 'object':
                y = pd.factorize(y)[0]

            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)

            if model_name == "RandomForest":
                model = RandomForestClassifier(n_estimators=50, random_state=42)
            elif model_name == "LogisticRegression":
                model = LogisticRegression(max_iter=200)
            elif model_name == "SVM":
                model = SVC(probability=True)
            elif model_name == "DecisionTree":
                model = DecisionTreeClassifier()
            else:
                send_event({"error": f"Unsupported model: {model_name}"})
                sys.exit(1)

            # Simulated training with progress
            n_steps = 5
            for step in range(1, n_steps + 1):
                time.sleep(1)
                send_event({"progress": round((step / n_steps) * 100)})

            model.fit(X_train, y_train)

            y_pred = model.predict(X_test)
            acc = accuracy_score(y_test, y_pred)
            conf_mat = confusion_matrix(y_test, y_pred).tolist()
            try:
                roc_auc = roc_auc_score(y_test, model.predict_proba(X_test)[:, 1])
            except Exception:
                roc_auc = None

            final_metrics = {
                "accuracy": acc,
                "confusion_matrix": conf_mat,
                "roc_auc": roc_auc
            }
            send_event({"finalMetrics": final_metrics})

        elif learning_type == "Unsupervised":
            from sklearn.cluster import KMeans
            from sklearn.decomposition import PCA

            X = df.select_dtypes(include=[np.number]).dropna()
            if X.empty:
                send_event({"error": "No numeric features for unsupervised learning"})
                sys.exit(1)

            if model_name == "KMeans":
                model = KMeans(n_clusters=3, random_state=42)
            elif model_name == "PCA":
                model = PCA(n_components=2)
            else:
                send_event({"error": f"Unsupported model: {model_name}"})
                sys.exit(1)

            n_steps = 5
            for step in range(1, n_steps + 1):
                time.sleep(1)
                send_event({"progress": round((step / n_steps) * 100)})

            model.fit(X)

            if model_name == "KMeans":
                labels = model.labels_.tolist()
                final_metrics = {"cluster_counts": {str(i): labels.count(i) for i in set(labels)}}
            elif model_name == "PCA":
                explained_var = model.explained_variance_ratio_.tolist()
                final_metrics = {"explained_variance_ratio": explained_var}
            else:
                final_metrics = {}

            send_event({"finalMetrics": final_metrics})

        elif learning_type == "NLP":
            # Sentiment analysis demo using textblob
            from textblob import TextBlob

            if "text" not in df.columns:
                send_event({"error": "Dataset must have 'text' column for NLP"})
                sys.exit(1)

            texts = df["text"].dropna().astype(str)
            n_steps = 3
            sentiments = []
            for i, text in enumerate(texts):
                blob = TextBlob(text)
                sentiments.append(blob.sentiment.polarity)
                if (i + 1) % max(1, len(texts)//n_steps) == 0 or i == len(texts) - 1:
                    progress = int(((i + 1) / len(texts)) * 100)
                    send_event({"progress": progress})
                    time.sleep(0.5)

            avg_sentiment = sum(sentiments) / len(sentiments) if sentiments else 0
            final_metrics = {"average_sentiment_polarity": avg_sentiment}
            send_event({"finalMetrics": final_metrics})

        elif learning_type == "CV":
            # CNN demo using Keras on dummy data
            import tensorflow as tf
            from tensorflow.keras import layers, models

            # Create dummy dataset
            X = np.random.rand(100, 28, 28, 1).astype(np.float32)
            y = np.random.randint(0, 10, 100)

            model = models.Sequential([
                layers.Conv2D(32, (3, 3), activation='relu', input_shape=(28, 28, 1)),
                layers.MaxPooling2D((2, 2)),
                layers.Flatten(),
                layers.Dense(64, activation='relu'),
                layers.Dense(10, activation='softmax')
            ])

            model.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])

            class ProgressCallback(tf.keras.callbacks.Callback):
                def on_epoch_end(self, epoch, logs=None):
                    progress = int((epoch + 1) / self.params['epochs'] * 100)
                    send_event({"progress": progress, "epoch": epoch + 1, "accuracy": logs.get("accuracy"), "loss": logs.get("loss")})

            model.fit(X, y, epochs=3, batch_size=16, callbacks=[ProgressCallback()], verbose=0)

            final_metrics = {"final_accuracy": float(logs.get("accuracy")) if (logs := None) else None}
            send_event({"finalMetrics": final_metrics})

        else:
            send_event({"error": f"Unsupported learning type: {learning_type}"})
            sys.exit(1)

    except Exception:
        err = traceback.format_exc()
        send_event({"error": f"Training failed: {err}"})
        sys.exit(1)

if __name__ == "__main__":
    main()
