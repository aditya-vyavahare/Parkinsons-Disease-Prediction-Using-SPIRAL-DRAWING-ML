print("APP.PY STARTED")

from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
from PIL import Image
from skimage.feature import hog

app = Flask(__name__)

# Load the final trained SVM model
svm_model = joblib.load("final_svm_model.pkl")


def preprocess_image(image):
    # Convert to grayscale
    image = image.convert("L")

    # Resize to the same size used during training
    image = image.resize((128, 128))

    # Convert image to NumPy array
    image = np.array(image)

    # Normalize pixel values from 0-255 to 0-1
    image = image / 255.0

    # Extract HOG features
    features = hog(
        image,
        orientations=9,
        pixels_per_cell=(8, 8),
        cells_per_block=(2, 2),
        block_norm="L2-Hys"
    )

    return features.reshape(1, -1)


@app.route("/")
def home():
    return render_template("home.html")


@app.route("/analyze")
def analyze():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]

    try:
        image = Image.open(file)

        # Preprocess the uploaded image
        features = preprocess_image(image)

        # Make prediction
        prediction = svm_model.predict(features)[0]

        if prediction == 0:
            result = "Healthy"
        else:
            result = "Parkinson's"

        return jsonify({
            "prediction": result
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)