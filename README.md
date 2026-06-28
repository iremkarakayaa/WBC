# WBC Cell Classification System

AI-powered White Blood Cell (WBC) classification platform with a production-ready **FastAPI** backend and **React + Vite** frontend.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS, Axios, Chart.js |
| Backend | FastAPI, PyTorch, OpenCV (CLAHE) |
| Model | ResNet50 (custom head, ~94% test accuracy) |

## WBC Classes

- Neutrophil
- Eosinophil
- Basophil
- Lymphocyte
- Monocyte

## Project Structure

```
deneme_wbc/
├── backend/
│   └── app/
│       ├── api/          # Routes (predict, stats, health)
│       ├── services/     # Business logic
│       ├── models/       # ML classifier
│       ├── schemas/      # Pydantic DTOs
│       ├── utils/        # CLAHE, logging, encoding
│       └── main.py
├── frontend/
│   └── src/
│       ├── components/   # UI modules
│       ├── pages/        # Dashboard
│       ├── hooks/        # usePrediction, useStats
│       ├── services/     # Axios API client
│       └── context/      # Theme (dark mode)
├── best_resnet50.pth kopyası
├── split_dataset/train/  # Class folder names (can be empty)
├── predict.py            # CLI inference (legacy)
└── docker-compose.yml
```

## Local Development

### 1. Backend

```bash
cd backend
python3 -m pip install -r requirements.txt
cp .env.example .env

# From deneme_wbc root (parent must contain model + split_dataset)
cd ..
export PYTHONPATH="$(pwd)/backend"
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 --app-dir backend
```

Swagger: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

App: http://localhost:5173

### 3. Login (Test Hesabı)

Uygulama açıldığında giriş ekranı gelir. Test için:

| Alan | Değer |
|------|-------|
| E-posta | `admin@wbc.lab` |
| Şifre | `admin123` |

Bu hesap ilk backend başlatılışında PostgreSQL `users` tablosuna otomatik oluşturulur.

## API

### `POST /api/v1/predict`

Multipart file upload (`file`).

**Response:**

```json
{
  "prediction": "Neutrophil",
  "confidence": 98.45,
  "probabilities": { "Neutrophil": 98.45, "Monocyte": 0.75 },
  "inference_time": 0.23,
  "model_name": "ResNet50-WBC",
  "original_image": "data:image/jpeg;base64,...",
  "processed_image": "data:image/jpeg;base64,..."
}
```

### `GET /api/v1/stats` — Dashboard metrics

### `GET /api/v1/health` — System health

## Docker

```bash
docker compose up --build
```

- API: http://localhost:8000
- UI: http://localhost

## Model Dosyası (GitHub'da yok)

Model dosyası (~94 MB) GitHub boyut limiti nedeniyle repoda **bulunmaz**. Projeyi klonladıktan sonra modeli proje köküne manuel olarak yerleştirmeniz gerekir:

```
WBC_Bitirme/
└── best_resnet50.pth kopyası   ← bu dosya repoda yok
```

**Seçenekler:**

1. **Kendi eğitilmiş modeliniz** — `WBC kopyası.ipynb` notebook'unu Google Colab'da çalıştırın; eğitim sonunda `best_resnet50.pth` üretilir. Dosyayı proje köküne `best_resnet50.pth kopyası` adıyla kopyalayın.

2. **Yerel kopya** — Eğitim yaptığınız makinedeki mevcut dosyayı proje klasörüne kopyalayın.

Backend başlatıldığında model yoksa `/predict` uç noktası çalışmaz; `/health` yanıtında `model_loaded: false` görürsünüz.

## Requirements

- Python 3.11+
- Node.js 20+
- Model file: `best_resnet50.pth kopyası` (manuel — yukarıya bakın)
- Class labels: `split_dataset/train/{basophil,eosinophil,...}/`
