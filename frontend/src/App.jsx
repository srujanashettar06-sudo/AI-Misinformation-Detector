
import { useState } from 'react';
import './App.css';

function App() {
  const [news, setNews] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    if (!news.trim()) {
      alert('Please enter news text!');
      return;
    }

    setLoading(true);
    setResult('');

    try {
      const response = await fetch('http://ai-misinformation-detector.onrender.com/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ news })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      setResult(
        `Prediction: ${data.prediction} | Confidence: ${data.confidence}%`
      );

    } catch (error) {
      setResult('Error: ' + error.message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">

      {/* Website Header */}
      <header className="header">
        <h2>AI Misinformation Detector</h2>
        <p>Smart News Analysis Using Artificial Intelligence</p>
      </header>

      {/* Main Content */}
      <div className="container">

        <h1>AI Misinformation Detector</h1>

        <p>
          Detect potentially misleading news using Artificial Intelligence
          and Natural Language Processing.
        </p>

        <textarea
          placeholder="Paste your news article here..."
          value={news}
          onChange={(e) => setNews(e.target.value)}
        />

        {/* Buttons */}
        <div className="button-group">

          <button onClick={handleCheck} disabled={loading}>
            {loading ? 'Checking...' : 'Analyze News'}
          </button>

          <button
            className="clear-btn"
            disabled={loading}
            onClick={() => {
              setNews('');
              setResult('');
            }}
          >
            Clear
          </button>

        </div>

        {/* Prediction Result */}
        {result && (
          <div className={`result ${
            result.includes('REAL') ? 'real' : 'fake'
          }`}>
            <h3>Analysis Result</h3>
            <p>{result}</p>
          </div>
        )}

      </div>

      {/* About Project Section */}
      <section className="about">
        <h2>About Our Project</h2>

        <p>
          AI Misinformation Detector is a web-based application
          that uses Artificial Intelligence and Natural Language
          Processing to classify news articles as REAL or FAKE.
        </p>

        <p>
          The system uses an LSTM deep learning model trained
          on a dataset of fake and real news articles to generate
          predictions with a confidence score.
        </p>
      </section>

      {/* How to Use Section */}
      <section className="about instructions">
        <h2>How to Use</h2>

        <div className="steps">
          <p><strong>Step 1:</strong> Open the AI Misinformation Detector website.</p>

          <p><strong>Step 2:</strong> Copy a news article and paste it into the text box.</p>

          <p><strong>Step 3:</strong> Click the Analyze News button.</p>

          <p><strong>Step 4:</strong> Wait for the AI model to process the news.</p>

          <p><strong>Step 5:</strong> View the prediction and confidence score.</p>
        </div>
      </section>

    </div>
  );
}

export default App;
