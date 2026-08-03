from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from scraper import scrape_classeviva
from compiler import execute_code

app = FastAPI(title="OmniSchool Backend")

# Configurazione CORS fondamentale
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SyncRequest(BaseModel):
    username: str
    password: str

class ExecuteRequest(BaseModel):
    code: str
    language: str

@app.get("/")
def read_root():
    return {"status": "ok", "message": "OmniSchool Backend is running"}

@app.post("/api/sync/classeviva")
async def sync_classeviva(request: SyncRequest):
    result = scrape_classeviva(request.username, request.password)
    return result

@app.get("/api/sync/classeviva")
async def sync_classeviva_test():
    result = scrape_classeviva("test_user", "test_pass")
    return result

@app.post("/api/execute")
async def execute_code_endpoint(request: ExecuteRequest):
    result = execute_code(request.code, request.language)
    return result


# --- GESTIONE RELAY P2P ---

# Variabile globale in memoria per fare da ponte tra i dispositivi
relay_data = {}

@app.post("/api/relay/push")
async def relay_push(data: dict):
    global relay_data
    relay_data = data
    return {"status": "ok", "message": "Dati salvati nel relay"}

@app.get("/api/relay/pull")
async def relay_pull():
    return relay_data

from fastapi import WebSocket, WebSocketDisconnect
from typing import List

# Lista delle connessioni WebSocket attive
connected_clients: List[WebSocket] = []

@app.websocket("/ws/relay")
async def websocket_relay(websocket: WebSocket):
    await websocket.accept()
    connected_clients.append(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # fa da bridge: inoltra il messaggio a tutti gli altri client connessi
            for client in connected_clients:
                if client != websocket:
                    await client.send_text(data)
    except WebSocketDisconnect:
        connected_clients.remove(websocket)