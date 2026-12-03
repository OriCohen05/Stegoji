"""
Stegoji encryption: AES-256-GCM, with the encrypted bytes written as emojis.

Every message gets a fresh random 256-bit key and a fresh random nonce. GCM authenticates
the ciphertext, so a wrong key or a single changed emoji makes decryption fail instead of
producing garbage.

Emoji message layout, one emoji per byte:
    version (1) | nonce (12) | ciphertext (len(message)) | auth tag (16)

The key is shared as URL-safe base64 text (43 characters).

@author Yahel Braun
"""

import base64
import binascii
import os

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

FORMAT_VERSION = 1
KEY_SIZE = 32
NONCE_SIZE = 12
TAG_SIZE = 16
MAX_MESSAGE_BYTES = 4096

VARIATION_SELECTOR = "\uFE0F"

_EMOJI_RANGES = (
    (0x1F600, 0x1F64F),
    (0x1F680, 0x1F6C5),
    (0x1F910, 0x1F93A),
    (0x1F950, 0x1F970),
    (0x1F980, 0x1F99D),
)

EMOJI_ALPHABET = tuple(chr(code) for start, end in _EMOJI_RANGES for code in range(start, end + 1))
_BYTE_BY_EMOJI = {emoji: value for value, emoji in enumerate(EMOJI_ALPHABET)}

assert len(EMOJI_ALPHABET) == 256 and len(_BYTE_BY_EMOJI) == 256


class DecryptionError(ValueError):
    pass


class MessageTooLongError(ValueError):
    pass


def bytes_to_emojis(data: bytes) -> str:
    return ''.join(EMOJI_ALPHABET[byte] for byte in data)


def emojis_to_bytes(text: str) -> bytes:
    result = bytearray()
    for char in text.replace(VARIATION_SELECTOR, ''):
        if char.isspace():
            continue
        byte = _BYTE_BY_EMOJI.get(char)
        if byte is None:
            raise DecryptionError(f"'{char}' is not a Stegoji emoji")
        result.append(byte)
    return bytes(result)


def encode_key(key: bytes) -> str:
    return base64.urlsafe_b64encode(key).rstrip(b'=').decode('ascii')


def decode_key(text: str) -> bytes:
    text = text.strip()
    try:
        key = base64.urlsafe_b64decode(text + '=' * (-len(text) % 4))
    except (binascii.Error, ValueError) as error:
        raise DecryptionError('The key is not valid') from error
    if len(key) != KEY_SIZE:
        raise DecryptionError('The key is not valid')
    return key


def encrypt(message: str) -> tuple[str, str]:
    plaintext = message.encode('utf-8')
    if len(plaintext) > MAX_MESSAGE_BYTES:
        raise MessageTooLongError(f'Message must be at most {MAX_MESSAGE_BYTES} bytes')

    key = AESGCM.generate_key(bit_length=KEY_SIZE * 8)
    nonce = os.urandom(NONCE_SIZE)
    header = bytes([FORMAT_VERSION])
    ciphertext = AESGCM(key).encrypt(nonce, plaintext, header)

    return bytes_to_emojis(header + nonce + ciphertext), encode_key(key)


def decrypt(emojis: str, key_text: str) -> str:
    key = decode_key(key_text)
    payload = emojis_to_bytes(emojis)

    if len(payload) < 1 + NONCE_SIZE + TAG_SIZE:
        raise DecryptionError('The message is too short to be a Stegoji message')

    header, nonce, ciphertext = payload[:1], payload[1:1 + NONCE_SIZE], payload[1 + NONCE_SIZE:]
    if header[0] != FORMAT_VERSION:
        raise DecryptionError('Unsupported Stegoji message version')

    try:
        plaintext = AESGCM(key).decrypt(nonce, ciphertext, header)
    except InvalidTag as error:
        raise DecryptionError('Wrong key, or the message was changed') from error

    try:
        return plaintext.decode('utf-8')
    except UnicodeDecodeError as error:
        raise DecryptionError('The message is not valid text') from error


def main():
    message = input('Enter Text: ')

    emojis, key = encrypt(message)
    print(f'Encrypted data: {emojis}')
    print(f'Key: {key}')
    print(f'Decrypted data: {decrypt(emojis, key)}')

    tampered = EMOJI_ALPHABET[(_BYTE_BY_EMOJI[emojis[-1]] + 1) % 256]
    try:
        decrypt(emojis[:-1] + tampered, key)
    except DecryptionError as error:
        print(f'Tampered message rejected: {error}')


if __name__ == '__main__':
    main()
