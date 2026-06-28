import logging

import cv2
import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from torchvision import transforms

logger = logging.getLogger(__name__)

_PREPROCESS = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])


def _get_last_conv_layer(model: nn.Module) -> nn.Module:
    """ResNet50'nin son conv katmanını döner (layer4[-1].conv3)."""
    return model.layer4[-1].conv3


def generate_gradcam(
    model: nn.Module,
    processed_rgb: np.ndarray,
    target_class_idx: int,
    image_size: int,
    device: str,
) -> np.ndarray:
    """
    Grad-CAM ısı haritası üretir.
    Returns: RGB numpy array (image_size x image_size x 3), uint8.
    """
    model.eval()

    pil = Image.fromarray(processed_rgb.astype(np.uint8)).resize(
        (image_size, image_size), Image.BILINEAR
    )
    # requires_grad=True olması zorunlu — yoksa ara tensörlere hook eklenemez
    tensor = _PREPROCESS(pil).unsqueeze(0).to(device).requires_grad_(True)

    activations: list[torch.Tensor] = []
    gradients: list[torch.Tensor] = []

    target_layer = _get_last_conv_layer(model)

    def fwd_hook(module: nn.Module, inp: tuple, out: torch.Tensor) -> None:
        activations.clear()
        activations.append(out)
        out.retain_grad()
        out.register_hook(lambda g: gradients.append(g.detach()))

    handle = target_layer.register_forward_hook(fwd_hook)

    try:
        with torch.enable_grad():
            output = model(tensor)
            model.zero_grad()
            output[0, target_class_idx].backward()
    finally:
        handle.remove()

    if not activations or not gradients:
        raise RuntimeError("Grad-CAM: hook verisi boş — aktivasyon veya gradyan yakalanamadı.")

    act = activations[0].squeeze(0).detach().cpu()   # (C, H, W)
    grad = gradients[0].squeeze(0).cpu()              # (C, H, W)

    weights = grad.mean(dim=(1, 2))                           # (C,)
    cam = torch.relu((weights[:, None, None] * act).sum(dim=0))  # (H, W)

    cam_np = cam.numpy()
    cam_min, cam_max = cam_np.min(), cam_np.max()
    if cam_max > cam_min:
        cam_np = (cam_np - cam_min) / (cam_max - cam_min)
    else:
        cam_np = np.zeros_like(cam_np)

    cam_resized = cv2.resize(cam_np, (image_size, image_size))
    heatmap = cv2.applyColorMap(
        (cam_resized * 255).astype(np.uint8), cv2.COLORMAP_JET
    )
    heatmap_rgb = cv2.cvtColor(heatmap, cv2.COLOR_BGR2RGB)

    orig_arr = np.array(pil, dtype=np.float32)
    overlay = (0.55 * orig_arr + 0.45 * heatmap_rgb).clip(0, 255).astype(np.uint8)
    return overlay


def gradcam_to_base64(overlay_rgb: np.ndarray) -> str:
    from app.utils.image_encoding import ndarray_to_base64_jpeg
    return ndarray_to_base64_jpeg(overlay_rgb)
