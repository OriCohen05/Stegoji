from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from encryption.emoji_algorithm import (
    MIN_PASSWORD_LENGTH,
    DecryptionError,
    MessageTooLongError,
    decrypt,
    encrypt,
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


MAX_PASSWORD_LENGTH = 256


class EncryptRequest(BaseModel):
    message: str = Field(..., min_length=1)
    password: str = Field(..., min_length=MIN_PASSWORD_LENGTH, max_length=MAX_PASSWORD_LENGTH)


class EncryptResponse(BaseModel):
    message: str


class DecryptRequest(BaseModel):
    data: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1, max_length=MAX_PASSWORD_LENGTH)


class DecryptResponse(BaseModel):
    output: str


@app.post("/api/encrypt", response_model=EncryptResponse)
def encrypt_api(request: EncryptRequest):
    try:
        return EncryptResponse(message=encrypt(request.message, request.password))
    except MessageTooLongError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/decrypt", response_model=DecryptResponse)
def decrypt_api(request: DecryptRequest):
    try:
        return DecryptResponse(output=decrypt(request.data, request.password))
    except DecryptionError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8080)
