import json
from pathlib import Path
from typing import List
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="API Dashboard Inventaris - UTS Web App Dev",
    description="REST API untuk mengelola data stok inventaris gudang (NIM: 25120400006 - Soal B).",
    version="1.0.0"
)

# Mengaktifkan CORS agar frontend lokal dapat mengakses backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Skema Pydantic untuk validasi Request & Response
class BarangBase(BaseModel):
    nama: str = Field(..., min_length=2, description="Nama barang inventaris")
    kategori: str = Field(..., min_length=2, description="Kategori barang")
    jumlah_stok: int = Field(..., ge=0, description="Jumlah stok barang (bilangan bulat >= 0)")
    lokasi_gudang: str = Field(..., min_length=2, description="Lokasi penyimpanan di gudang")

class BarangCreate(BarangBase):
    pass

class BarangUpdate(BaseModel):
    nama: str = Field(..., min_length=2)
    kategori: str = Field(..., min_length=2)
    jumlah_stok: int = Field(..., ge=0)
    lokasi_gudang: str = Field(..., min_length=2)

class BarangResponse(BarangBase):
    id: int

# Penyimpanan in-memory dari file JSON saat server mulai
SEED_FILE = Path(__file__).parent / "seed_data.json"
inventaris_db: List[dict] = []

def load_seed_data():
    global inventaris_db
    if SEED_FILE.exists():
        with open(SEED_FILE, "r", encoding="utf-8") as f:
            inventaris_db = json.load(f)

load_seed_data()

@app.get(
    "/api/barang",
    response_model=List[BarangResponse],
    summary="Ambil semua data barang",
    description="Mengembalikan seluruh daftar barang inventaris yang tersimpan di memori server."
)
def get_all_barang():
    return inventaris_db

@app.post(
    "/api/barang",
    response_model=BarangResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Tambah barang baru",
    description="Menambahkan item barang baru ke daftar inventaris dengan validasi tipe data Pydantic."
)
def create_barang(barang: BarangCreate):
    next_id = max((item["id"] for item in inventaris_db), default=0) + 1
    new_item = {
        "id": next_id,
        **barang.model_dump()
    }
    inventaris_db.append(new_item)
    return new_item

@app.put(
    "/api/barang/{barang_id}",
    response_model=BarangResponse,
    summary="Update data/stok barang",
    description="Memperbarui informasi dan jumlah stok barang berdasarkan ID (Fitur Bonus)."
)
def update_barang(barang_id: int, payload: BarangUpdate):
    for item in inventaris_db:
        if item["id"] == barang_id:
            item.update(payload.model_dump())
            return item
    raise HTTPException(status_code=404, detail=f"Barang dengan ID {barang_id} tidak ditemukan")

@app.delete(
    "/api/barang/{barang_id}",
    status_code=status.HTTP_200_OK,
    summary="Hapus barang berdasarkan ID",
    description="Menghapus satu entitas barang dari memori berdasarkan ID-nya."
)
def delete_barang(barang_id: int):
    global inventaris_db
    initial_length = len(inventaris_db)
    inventaris_db = [item for item in inventaris_db if item["id"] != barang_id]
    if len(inventaris_db) == initial_length:
        raise HTTPException(status_code=404, detail=f"Barang dengan ID {barang_id} tidak ditemukan")
    return {"message": f"Barang dengan ID {barang_id} berhasil dihapus"}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)