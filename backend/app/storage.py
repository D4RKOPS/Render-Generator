import os
from pathlib import Path

class StorageManager:
    def __init__(self, base_path: str = None):
        if base_path is None:
            # Si no se proporciona una ruta base, usar una carpeta 'uploads' en el directorio actual
            base_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
        
        self.base_path = Path(base_path)
        # Crear el directorio si no existe
        os.makedirs(self.base_path, exist_ok=True)

    async def save_file(self, file_content: bytes, filename: str) -> str:
        """
        Guarda un archivo en el sistema de archivos.
        
        Args:
            file_content: El contenido del archivo en bytes
            filename: El nombre del archivo
        
        Returns:
            str: La ruta relativa donde se guardó el archivo
        """
        # Generar una ruta segura para el archivo
        safe_filename = Path(filename).name  # Solo tomar el nombre del archivo, no la ruta
        file_path = self.base_path / safe_filename
        
        # Escribir el archivo
        with open(file_path, 'wb') as f:
            f.write(file_content)
        
        return str(file_path)

    async def get_file_path(self, filename: str) -> Path:
        """
        Obtiene la ruta completa de un archivo.
        
        Args:
            filename: El nombre del archivo
        
        Returns:
            Path: La ruta completa del archivo
        """
        return self.base_path / filename

    async def delete_file(self, filename: str) -> bool:
        """
        Elimina un archivo del sistema de archivos.
        
        Args:
            filename: El nombre del archivo a eliminar
        
        Returns:
            bool: True si el archivo fue eliminado, False si no existía
        """
        file_path = self.base_path / filename
        try:
            os.remove(file_path)
            return True
        except FileNotFoundError:
            return False