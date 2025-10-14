import React, { useState } from 'react';

const RenderResult = ({ result, onNewRender }) => {
  const [showFullscreen, setShowFullscreen] = useState(false);

  if (!result || !result.result_url) return null;

  const imageUrl = `http://localhost:8000${result.result_url}`;

  const handleDownload = async () => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `render-${result.job_id}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error al descargar:', error);
      alert('Error al descargar la imagen');
    }
  };

  return (
    <div className="render-result">
      <div className="result-header">
        <h2>✨ Render Generado</h2>
        <div className="result-actions">
          <button onClick={handleDownload} className="btn-download">
            ⬇ Descargar
          </button>
          <button onClick={onNewRender} className="btn-new">
            ➕ Nuevo Render
          </button>
        </div>
      </div>

      <div className="result-image-container">
        <img
          src={imageUrl}
          alt="Render generado"
          className="result-image"
          onClick={() => setShowFullscreen(true)}
        />
        <div className="zoom-hint">Click para ampliar</div>
      </div>

      <div className="result-info">
        <p>
          <strong>Job ID:</strong> {result.job_id}
        </p>
        <p>
          <strong>Generado:</strong>{' '}
          {new Date(result.created_at).toLocaleString('es-ES')}
        </p>
      </div>

      {showFullscreen && (
        <div
          className="fullscreen-overlay"
          onClick={() => setShowFullscreen(false)}
        >
          <div className="fullscreen-content">
            <button
              className="close-fullscreen"
              onClick={() => setShowFullscreen(false)}
            >
              ✕
            </button>
            <img src={imageUrl} alt="Render fullscreen" />
          </div>
        </div>
      )}
    </div>
  );
};

export default RenderResult;