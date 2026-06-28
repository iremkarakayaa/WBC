import base64
from io import BytesIO

import numpy as np
from PIL import Image


def ndarray_to_base64_jpeg(rgb: np.ndarray, quality: int = 90) -> str:
    pil = Image.fromarray(rgb.astype(np.uint8))
    buffer = BytesIO()
    pil.save(buffer, format="JPEG", quality=quality)
    encoded = base64.b64encode(buffer.getvalue()).decode("utf-8")
    return f"data:image/jpeg;base64,{encoded}"


def bytes_to_base64_data_url(image_bytes: bytes, mime: str = "image/jpeg") -> str:
    encoded = base64.b64encode(image_bytes).decode("utf-8")
    return f"data:{mime};base64,{encoded}"
