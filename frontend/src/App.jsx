
import { useState } from 'react';
import './App.css';

function App() {
  const [news, setNews] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState('Home');
  const [darkMode, setDarkMode] = useState(false);
  const [history, setHistory] = useState([]);

  const handleCheck = async () => {
    if (!news.trim()) {
      alert('Please enter news text!');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(
        'https://ai-misinformation-detector.onrender.com/predict',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ news })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      const prediction = {
        prediction: data.prediction,
        confidence: data.confidence,
        date: new Date().toLocaleString(),
        text: news
      };

      setResult(prediction);
      setHistory(prev => [prediction, ...prev]);

    } catch (error) {
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { name: 'Home', icon: '⌂' },
    { name: 'Analytics', icon: '▥' },
    { name: 'History', icon: '◷' },
    { name: 'About', icon: 'ⓘ' }
  ];

  const total = history.length;
  const realCount = history.filter(x => x.prediction === 'REAL').length;
  const fakeCount = history.filter(x => x.prediction === 'FAKE').length;

  return (
    <div className={`app ${darkMode ? 'dark' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>TruthGuard AI</h2>
            <span>Intelligent News Analysis</span>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          {menuItems.map(item => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? 'active' : ''}`}
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            className={`nav-item ${activePage === 'Settings' ? 'active' : ''}`}
            onClick={() => setActivePage('Settings')}
          >
            <span>⚙</span> Settings
          </button>

          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>Project User</strong>
              <span>Student Account</span>
            </div>
            <span className="profile-dots">•••</span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / {activePage}</span>
            <h2>{activePage === 'Home' ? 'Dashboard' : activePage}</h2>
          </div>

          <button className="theme-button" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? '☀ Light mode' : '☾ Dark mode'}
          </button>
        </header>

        {activePage === 'Home' && (
          <>
            <section className="welcome">
              <div>
                <span className="eyebrow">AI-POWERED NEWS ANALYSIS</span>
                <h1>Detect misinformation with confidence.</h1>
                <p>
                  Analyze news content using our LSTM-based deep learning model.
                </p>
              </div>
              <div className="welcome-icon">✦</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <span>Total Analyses</span>
                <h2>{total}</h2>
                <small>Analyses in this session</small>
              </div>
              <div className="stat-card">
                <span>REAL Predictions</span>
                <h2 className="green">{realCount}</h2>
                <small>Classified as REAL</small>
              </div>
              <div className="stat-card">
                <span>FAKE Predictions</span>
                <h2 className="red">{fakeCount}</h2>
                <small>Classified as FAKE</small>
              </div>
            </section>

            <section className="analysis-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">ANALYSIS TOOL</span>
                  <h2>Analyze News Article</h2>
                </div>
                <span className="ai-badge">✦ AI Powered</span>
              </div>

              <p className="description">
                Paste a news headline or article below to analyze its classification.
              </p>

              <textarea
                placeholder="Paste your news article or headline here..."
                value={news}
                onChange={e => setNews(e.target.value)}
              />

              <div className="input-footer">
                <span>{news.length} characters</span>
                <div className="button-group">
                  <button
                    className="secondary-button"
                    disabled={loading}
                    onClick={() => {
                      setNews('');
                      setResult(null);
                    }}
                  >
                    Clear
                  </button>
                  <button
                    className="primary-button"
                    onClick={handleCheck}
                    disabled={loading}
                  >
                    {loading ? 'Analyzing...' : '✦ Analyze News'}
                  </button>
                </div>
              </div>

              {result && (
                <div className={`result-card ${
                  result.error ? 'error' :
                  result.prediction === 'REAL' ? 'real' : 'fake'
                }`}>
                  <h3>{result.error ? 'Analysis Error' : 'Analysis Result'}</h3>
                  {result.error ? (
                    <p>{result.error}</p>
                  ) : (
                    <>
                      <h2>{result.prediction}</h2>
                      <p>Model confidence: {result.confidence}%</p>
                    </>
                  )}
                </div>
              )}

              <p className="disclaimer">
                Note: This model provides a dataset-based prediction, not independent
                verification of the truth of an article.
              </p>
            </section>
          </>
        )}

        {activePage === 'Analytics' && (
          <section className="content-card">
            <span className="eyebrow">PERFORMANCE OVERVIEW</span>
            <h2>Analytics Dashboard</h2>
            <p className="description">
              Summary of your news analyses in this session.
            </p>
            <div className="stats-grid">
              <div className="stat-card"><span>Total Analyses</span><h2>{total}</h2></div>
              <div className="stat-card"><span>REAL</span><h2 className="green">{realCount}</h2></div>
              <div className="stat-card"><span>FAKE</span><h2 className="red">{fakeCount}</h2></div>
            </div>
            <div className="chart-card">
              <h3>Prediction Distribution</h3>
              <div className="bar-row">
                <span>REAL</span>
                <div className="bar-track"><div className="bar real-bar" style={{ width: total ? `${realCount / total * 100}%` : '0%' }} /></div>
                <strong>{realCount}</strong>
              </div>
              <div className="bar-row">
                <span>FAKE</span>
                <div className="bar-track"><div className="bar fake-bar" style={{ width: total ? `${fakeCount / total * 100}%` : '0%' }} /></div>
                <strong>{fakeCount}</strong>
              </div>
              {total === 0 && <p className="description">Analyze some news to see your statistics.</p>}
            </div>
          </section>
        )}

        {activePage === 'History' && (
          <section className="content-card">
            <span className="eyebrow">RECENT ACTIVITY</span>
            <h2>Prediction History</h2>
            {history.length === 0 ? (
              <p className="description">No predictions yet. Analyze a news article to get started.</p>
            ) : (
              <>
                <button className="secondary-button history-clear" onClick={() => setHistory([])}>
                  Clear History
                </button>
                {history.map((item, index) => (
                  <div className="history-item" key={index}>
                    <div>
                      <strong>{item.prediction}</strong>
                      <p>{item.text.slice(0, 100)}{item.text.length > 100 ? '...' : ''}</p>
                      <small>{item.date}</small>
                    </div>
                    <span>{item.confidence}%</span>
                  </div>
                ))}
              </>
            )}
          </section>
        )}

        {activePage === 'About' && (
          <section className="content-card">
            <span className="eyebrow">ABOUT THE PROJECT</span>
            <h2>AI Misinformation Detector</h2>
            <p className="description">
              A web-based application that uses an LSTM deep learning model
              to classify news articles as REAL or FAKE.
            </p>
            <h3>Technologies Used</h3>
            <div className="tech-list">
              <span>React</span><span>Python</span><span>Flask</span>
              <span>ONNX Runtime</span><span>LSTM</span><span>NLP</span>
            </div>
            <h3>How It Works</h3>
            <p className="description">
              The application preprocesses submitted text and sends it to the
              Flask API. The trained LSTM model returns a classification
              and confidence score.
            </p>
          </section>
        )}

        {activePage === 'Settings' && (
          <section className="content-card">
            <span className="eyebrow">PREFERENCES</span>
            <h2>Settings</h2>
            <div className="setting-row">
              <div><strong>Dark Mode</strong><p>Change the appearance of your dashboard.</p></div>
              <button className="primary-button" onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? 'Turn Off' : 'Turn On'}
              </button>
            </div>
            <div className="setting-row">
              <div><strong>Clear Prediction History</strong><p>Remove session history from this page.</p></div>
              <button className="secondary-button" onClick={() => setHistory([])}>Clear</button>
            </div>
            <div className="setting-row">
              <div><strong>About this application</strong><p>AI Misinformation Detector college project.</p></div>
              <span>Version 1.0</span>
            </div>
          </section>
        )}

        <footer className="footer">
          AI Misinformation Detector · College Project
        </footer>
      </main>
    </div>
  );
}

export default App;
