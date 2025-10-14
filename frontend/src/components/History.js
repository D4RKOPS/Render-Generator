import React, { useState, useEffect } from 'react';
import { getHistory } from '../services/api';

const History = ({ onSelectRender }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await getHistory();
      setHistory(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar el historial');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="history-loading">Cargando historial...</div>;
  if (error) return <div className="history-error">{error}</div>;
  if (history.length === 0) return <div className="history-empty">No hay renders aún</div>;

  return (
    <div className="history">
      <div className="history-header">
        <h3>📚 Historial de Renders</h3>
        <button onClick={loadHistory} className="btn-refresh">
          🔄 Actualizar
        </button>
      </div>

      <div className="history-grid">
        {history.map((item) => (
          <div
            key={item.job_id}
            className={`history-card ${item.status}`}
            onClick={() => item.status === 'completed' && onSelectRender(item)}
          >
            {item.result_url ? (
              <img
                src={`http://localhost:8000${item.result_url}`}
                alt="Render thumbnail"
                className="history-thumbnail"
              />
            ) : (
              <div className="history-placeholder">
                {item.status === 'processing' ? '⏳' : '❌'}
              </div>
            )}

            <div className="history-info">
              <span className={`status-badge ${item.status}`}>
                {item.status === 'completed' && '✓ Completado'}
                {item.status === 'processing' && '⏳ Procesando'}
                {item.status === 'failed' && '✗ Fallido'}
              </span>
              <span className="history-type">
                {item.input_type === 'image' ? '🖼️ Imagen' : '📝 Texto'}
              </span>
              <span className="history-date">
                {new Date(item.created_at).toLocaleDateString('es-ES')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default History;