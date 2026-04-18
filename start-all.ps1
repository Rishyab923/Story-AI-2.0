# ==============================
# 🚀 STORY AI FULL START SCRIPT
# ==============================

Write-Host "Starting Story AI Full System..." -ForegroundColor Cyan

# ------------------------------
# Terminal 1: ML SERVICE
# ------------------------------
Start-Process powershell -ArgumentList "-NoExit", "-Command", "
cd ml_service;
Write-Host 'Starting ML Service...' -ForegroundColor Yellow;
python app.py
"

# ------------------------------
# Terminal 2: RAG (FastAPI)
# ------------------------------
Start-Process powershell -ArgumentList "-NoExit", "-Command", "
cd rag;
Write-Host 'Starting RAG API...' -ForegroundColor Yellow;
uvicorn rag_api:app --reload --port 8000
"

# ------------------------------
# Terminal 3: RAG 2.0 (Flask)
# ------------------------------
Start-Process powershell -ArgumentList "-NoExit", "-Command", "
cd rag2.0;
Write-Host 'Starting RAG 2.0...' -ForegroundColor Yellow;
python rag_api.py
"

# ------------------------------
# Terminal 4: SPRING BOOT BACKEND
# ------------------------------
Start-Process powershell -ArgumentList "-NoExit", "-Command", "
cd backend;
Write-Host 'Starting Backend...' -ForegroundColor Yellow;
mvn spring-boot:run
"

# ------------------------------
# Terminal 5: FRONTEND (React)
# ------------------------------
Start-Process powershell -ArgumentList "-NoExit", "-Command", "
cd frontend;
Write-Host 'Starting Frontend...' -ForegroundColor Yellow;
npm run dev
"

Write-Host "🚀 All services started!" -ForegroundColor Green