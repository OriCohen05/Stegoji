from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from encryption.emoji_algorithm import DecryptionError, MessageTooLongError, decrypt, encrypt

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class EncryptRequest(BaseModel):
    message: str = Field(..., min_length=1)


class EncryptResponse(BaseModel):
    message: str
    key: str


class DecryptRequest(BaseModel):
    data: str = Field(..., min_length=1)
    key: str = Field(..., min_length=1)


class DecryptResponse(BaseModel):
    output: str


@app.post("/api/encrypt", response_model=EncryptResponse)
async def encrypt_api(request: EncryptRequest):
    try:
        encrypted, key = encrypt(request.message)
    except MessageTooLongError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    return EncryptResponse(message=encrypted, key=key)


@app.post("/api/decrypt", response_model=DecryptResponse)
async def decrypt_api(request: DecryptRequest):
    try:
        return DecryptResponse(output=decrypt(request.data, request.key))
    except DecryptionError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8080)
