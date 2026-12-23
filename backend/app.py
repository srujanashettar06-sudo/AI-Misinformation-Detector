
from flask import Flask, request, jsonify
from flask_cors import CORS
import onnxruntime as ort
import json
import numpy as np
import re 
import os
from nltk.stem import PorterStemmer

app = Flask(__name__)
CORS(app)

# Load the trained ONNX model
model_path = os.path.join(os.path.dirname(__file__), "..", "model", "misinformation_lstm.onnx")
session = ort.InferenceSession(model_path)

# Load tokenizer JSON
with open(os.path.join(os.path.dirname(__file__), "..", "model", "tokenizer.json"), "r", encoding="utf-8") as file:
    tokenizer = json.load(file)

word_index = tokenizer["word_index"]
num_words = tokenizer["num_words"]
oov_token = tokenizer.get("oov_token", "<OOV>")
# Load stopwords
with open(os.path.join(os.path.dirname(__file__), "..", "model", "stopwords.json"), "r", encoding="utf-8") as file:
    stop_words = set(json.load(file))

stemmer = PorterStemmer()

# Text preprocessing (same as training)
def clean_text(text):
    text = str(text).lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    words = text.split()

    words = [
        stemmer.stem(word)
        for word in words
        if word not in stop_words
    ]

    return words
   

# Convert news text into model input
def prepare_text(text):
    words = clean_text(text)

    oov_index = word_index.get(oov_token, 1)

    sequence = [
        word_index.get(word, oov_index)
        if word_index.get(word, oov_index) < num_words
        else oov_index
        for word in words
    ]

    sequence = sequence[:500]
    sequence += [0] * (500 - len(sequence))

    return np.array([sequence], dtype=np.int32)

@app.route('/')
def home():
    return "AI Misinformation Detector API is running!"

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()

    if not data or not data.get('news', '').strip():
        return jsonify({'error': 'Please provide news text'}), 400

    news = data['news']

    input_data = prepare_text(news)

    input_name = session.get_inputs()[0].name
    output_name = session.get_outputs()[0].name

    prediction = session.run(
        [output_name],
        {input_name: input_data}
    )[0]

    probability = float(np.asarray(prediction).reshape(-1)[0])

    label = "REAL" if probability >= 0.5 else "FAKE"

    return jsonify({
        'prediction': label,
        'confidence': round(probability * 100, 2)
        if label == "REAL"
        else round((1 - probability) * 100, 2)
    })

if __name__ == '__main__':
    import os
    app.run(
        host='0.0.0.0',
        port=int(os.environ.get('PORT', 5000))
    )