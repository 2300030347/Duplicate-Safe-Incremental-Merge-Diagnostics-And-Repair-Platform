from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.merge_routes import router as merge_router

app = FastAPI(
    title="Duplicate Safe Incremental Merge Platform",
    description="Backend API for Duplicate-Safe Incremental Merge Diagnostics and Repair Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "status": "success",
        "message": "Welcome to Duplicate Safe Incremental Merge Platform API"
    }


app.include_router(merge_router)