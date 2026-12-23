import requests

url = "http://127.0.0.1:5000/predict"

data = {
    "news": "This is a sample news article for testing."
}

response = requests.post(url, json=data)

print("Response:", response.json())