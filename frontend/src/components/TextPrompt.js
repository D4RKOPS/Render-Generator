import React, { useState } from 'react';

const TextPrompt = ({ prompt, onPromptChange }) => {
  const [charCount, setCharCount] = useState(0);
  const maxChars = 500;

  const suggestions = [
    'Modern residential building with glass facade at sunset',
    'Contemporary office tower with green terraces and urban context',
    'Minimalist villa with large windows overlooking the ocean',
    'Industrial loft conversion with exposed brick and steel beams',
  ];

  const handleChange = (e) => {
    const text = e.target.value;
    if (text.length <= maxChars) {
      setCharCount(text.length);
      onPromptChange(text);
    }
  };

  const applySuggestion = (suggestion) => {
    onPromptChange(suggestion);
    setCharCount(suggestion.length);
  };

  return (
    <div className="text-prompt">
      <label htmlFor="prompt-textarea">
        Describe el render que deseas generar
      </label>
      <textarea
        id="prompt-textarea"
        value={prompt}
        onChange={handleChange}
        placeholder="Ej: Modern glass building with dramatic lighting, sunset atmosphere, photorealistic render..."
        rows="6"
        className="prompt-textarea"
      />
      <div className="char-counter">
        {charCount} / {maxChars} caracteres
      </div>

      <div className="suggestions">
        <p className="suggestions-title">Sugerencias:</p>
        <div className="suggestions-grid">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => applySuggestion(suggestion)}
              className="suggestion-chip"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TextPrompt;