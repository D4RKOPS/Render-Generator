import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 120000, // 2 minutos para generación
});

export const generateFromImage = async (imageFile, prompt, style = 'photorealistic') => {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('prompt', prompt);
  formData.append('style', style);

  const response = await api.post('/generate-from-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const generateFromText = async (prompt, style = 'photorealistic') => {
  const response = await api.post('/generate-from-text', {
    prompt,
    style,
  });

  return response.data;
};

export const getJobStatus = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}`);
  return response.data;
};

export const getHistory = async () => {
  const response = await api.get('/history');
  return response.data.history;
};

export default api;