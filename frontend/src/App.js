import React, { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import TextPrompt from './components/TextPrompt';
import RenderResult from './components/RenderResult';
import History from './components/History';
import LoadingSpinner from './components/LoadingSpinner';
import { generateFromImage, generateFromText } from './services/api';
import './styles/App.css';

function App() {
  const [inputMode, setInputMode] = useState('image'); // 'image' o 'text'
  const [selectedImage, setSelectedImage] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('photorealistic');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [showHistory, setShowHistory] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      alert('Por favor ingresa una descripción');
      return;
    }

    if (inputMode === 'image' && !selectedImage) {
      alert('Por favor selecciona una imagen');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let response;

      if (inputMode === 'image') {
        response = await generateFromImage(selectedImage, prompt, style);
      } else {
        response = await generateFromText(prompt, style);
      }

      setResult(response);
    } catch (err) {
      console.error('Error:', err);
      setError(err.response?.data?.detail || 'Error al generar el render');
    } finally {
      setLoading(false);
    }
  };

  const handleNewRender = () => {
    setResult(null);
    setSelectedImage(null);
    setPrompt('');
    setError(null);
  };

  const handleSelectFromHistory = (item) => {
    setResult(item);
    setShowHistory(false);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>🏗️ AI Render Generator</h1>
        <p className="subtitle">Genera renders fotorealistas con Inteligencia Artificial</p>
      </header>

      {!result && !loading && (
        <main className="app-main">
          {/* Selector de modo */}
          <div className="mode-selector">
            <button
              className={`mode-btn ${inputMode === 'image' ? 'active' : ''}`}
              onClick={() => setInputMode('image')}
            >
              🖼️ Desde Imagen
            </button>
            <button
              className={`mode-btn ${inputMode === 'text' ? 'active' : ''}`}
              onClick={() => setInputMode('text')}
            >
              📝 Desde Texto
            </button>
          </div>

          {/* Input area */}
          <div className="input-container">
            {inputMode === 'image' ? (
              <ImageUploader
                onImageSelect={setSelectedImage}
                selectedImage={selectedImage}
              />
            ) : (
              <TextPrompt prompt={prompt} onPromptChange={setPrompt} />
            )}

            {inputMode === 'image' && (
              <TextPrompt prompt={prompt} onPromptChange={setPrompt} />
            )}
          </div>

          {/* Selector de estilo */}
          <div className="style-selector">
            <label>Estilo de Render:</label>
            <div className="style-options">
              <button
                className={`style-btn ${style === 'photorealistic' ? 'active' : ''}`}
                onClick={() => setStyle('photorealistic')}
              >
                📸 Fotorealista
              </button>
              <button
                className={`style-btn ${style === 'conceptual' ? 'active' : ''}`}
                onClick={() => setStyle('conceptual')}
              >
                🎨 Conceptual
              </button>
              <button
                className={`style-btn ${style === 'sketch' ? 'active' : ''}`}
                onClick={() => setStyle('sketch')}
              >
                ✏️ Boceto
              </button>
            </div>
          </div>

          {/* Botón generar */}
          <button onClick={handleGenerate} className="btn-generate" disabled={loading}>
            ✨ Generar Render
          </button>

          {error && <div className="error-message">❌ {error}</div>}

          {/* Toggle historial */}
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="btn-toggle-history"
          >
            {showHistory ? '❌ Ocultar Historial' : '📚 Ver Historial'}
          </button>

          {showHistory && <History onSelectRender={handleSelectFromHistory} />}
        </main>
      )}

      {loading && (
        <LoadingSpinner message="Generando tu render... Esto puede tomar hasta 2 minutos" />
      )}

      {result && !loading && (
        <RenderResult result={result} onNewRender={handleNewRender} />
      )}

      <footer className="app-footer">
        <p>Powered by Gemini AI • {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

export default App;