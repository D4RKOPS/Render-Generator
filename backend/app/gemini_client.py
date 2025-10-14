import aiohttp
import base64
import json
from typing import Optional

class GeminiClient:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "https://generativelanguage.googleapis.com/v1beta"
        
    async def generate_from_image(
        self, 
        image_base64: str, 
        prompt: str,
        style: str = "photorealistic"
    ) -> bytes:
        """Genera render desde imagen + prompt"""
        
        style_prompts = {
            "photorealistic": "Photorealistic architectural render, ultra detailed, professional lighting, 8K quality",
            "conceptual": "Conceptual architectural visualization, artistic interpretation, creative design",
            "sketch": "Architectural sketch style, hand-drawn aesthetic, artistic linework"
        }
        
        enhanced_prompt = f"{style_prompts.get(style, '')} {prompt}"
        
        url = f"{self.base_url}/models/gemini-2.0-flash-exp:generateContent?key={self.api_key}"
        
        payload = {
            "contents": [{
                "parts": [
                    {
                        "inline_data": {
                            "mime_type": "image/jpeg",
                            "data": image_base64
                        }
                    },
                    {
                        "text": enhanced_prompt
                    }
                ]
            }],
            "generationConfig": {
                "temperature": 0.7,
                "maxOutputTokens": 2048
            }
        }
        
        timeout = aiohttp.ClientTimeout(total=120)
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.post(url, json=payload) as response:
                if response.status != 200:
                    error_text = await response.text()
                    raise Exception(f"Gemini API error: {response.status} - {error_text}")
                
                data = await response.json()
                
                # Extraer imagen generada
                try:
                    parts = data['candidates'][0]['content']['parts']
                    for part in parts:
                        if 'inline_data' in part:
                            image_data = part['inline_data']['data']
                            return base64.b64decode(image_data)
                    
                    # Si no hay inline_data, puede venir como texto base64
                    text_content = parts[0].get('text', '')
                    if text_content:
                        return base64.b64decode(text_content)
                    
                    raise Exception("No image data found in response")
                    
                except (KeyError, IndexError) as e:
                    raise Exception(f"Failed to extract image: {str(e)}")
    
    async def generate_from_text(
        self, 
        prompt: str,
        style: str = "photorealistic"
    ) -> bytes:
        """Genera render solo desde texto"""
        
        style_prompts = {
            "photorealistic": "Photorealistic architectural render, ultra detailed, professional photography",
            "conceptual": "Conceptual architectural design, artistic visualization",
            "sketch": "Architectural sketch, hand-drawn style"
        }
        
        enhanced_prompt = f"{style_prompts.get(style, '')} {prompt}. Modern architecture, high quality visualization."
        
        url = f"{self.base_url}/models/gemini-2.0-flash-preview-image-generation:generateContent?key={self.api_key}"
        
        payload = {
            "contents": [{
                "parts": [{"text": enhanced_prompt}]
            }],
            "generationConfig": {
                "temperature": 0.8,
                "maxOutputTokens": 2048
            }
        }
        
        timeout = aiohttp.ClientTimeout(total=120)
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.post(url, json=payload) as response:
                if response.status != 200:
                    error_text = await response.text()
                    raise Exception(f"Gemini API error: {response.status} - {error_text}")
                
                data = await response.json()
                
                try:
                    parts = data['candidates'][0]['content']['parts']
                    for part in parts:
                        if 'inline_data' in part:
                            image_data = part['inline_data']['data']
                            return base64.b64decode(image_data)
                    
                    text_content = parts[0].get('text', '')
                    if text_content:
                        return base64.b64decode(text_content)
                    
                    raise Exception("No image data found in response")
                    
                except (KeyError, IndexError) as e:
                    raise Exception(f"Failed to extract image: {str(e)}")