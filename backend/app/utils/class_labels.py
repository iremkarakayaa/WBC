DISPLAY_NAMES: dict[str, str] = {
    "basophil": "Basophil",
    "eosinophil": "Eosinophil",
    "lymphocyte": "Lymphocyte",
    "monocyte": "Monocyte",
    "neutrophil": "Neutrophil",
}


def to_display_name(internal_name: str) -> str:
    return DISPLAY_NAMES.get(internal_name.lower(), internal_name.title())


def all_display_names() -> list[str]:
    return list(DISPLAY_NAMES.values())
