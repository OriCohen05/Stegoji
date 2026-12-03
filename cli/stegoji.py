"""
Stegoji encryption: AES-256-GCM with a password-derived key, written as emojis.

The key is derived from the user's password with scrypt and a random salt, so the same
password gives a different key for every message and guessing passwords is expensive.
GCM authenticates the ciphertext, so a wrong password or a single changed emoji makes
decryption fail instead of producing garbage.

Emoji message layout, one emoji per byte:
    version (1) | salt (16) | nonce (12) | ciphertext (len(message)) | auth tag (16)

@author Yahel Braun
"""

import argparse
import getpass
import os
import sys

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.scrypt import Scrypt

FORMAT_VERSION = 2
KEY_SIZE = 32
SALT_SIZE = 16
NONCE_SIZE = 12
TAG_SIZE = 16
MAX_MESSAGE_BYTES = 4096
MIN_PASSWORD_LENGTH = 8

SCRYPT_N = 2 ** 15
SCRYPT_R = 8
SCRYPT_P = 1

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


class WeakPasswordError(ValueError):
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


def derive_key(password: str, salt: bytes) -> bytes:
    kdf = Scrypt(salt=salt, length=KEY_SIZE, n=SCRYPT_N, r=SCRYPT_R, p=SCRYPT_P)
    return kdf.derive(password.encode('utf-8'))


def encrypt(message: str, password: str) -> str:
    if len(password) < MIN_PASSWORD_LENGTH:
        raise WeakPasswordError(f'Password must be at least {MIN_PASSWORD_LENGTH} characters')

    plaintext = message.encode('utf-8')
    if len(plaintext) > MAX_MESSAGE_BYTES:
        raise MessageTooLongError(f'Message must be at most {MAX_MESSAGE_BYTES} bytes')

    salt = os.urandom(SALT_SIZE)
    nonce = os.urandom(NONCE_SIZE)
    header = bytes([FORMAT_VERSION]) + salt
    ciphertext = AESGCM(derive_key(password, salt)).encrypt(nonce, plaintext, header)

    return bytes_to_emojis(header + nonce + ciphertext)


def decrypt(emojis: str, password: str) -> str:
    payload = emojis_to_bytes(emojis)

    header_size = 1 + SALT_SIZE
    if len(payload) < header_size + NONCE_SIZE + TAG_SIZE:
        raise DecryptionError('The message is too short to be a Stegoji message')

    header = payload[:header_size]
    nonce = payload[header_size:header_size + NONCE_SIZE]
    ciphertext = payload[header_size + NONCE_SIZE:]

    if header[0] != FORMAT_VERSION:
        raise DecryptionError('Unsupported Stegoji message version')

    key = derive_key(password, header[1:])
    try:
        plaintext = AESGCM(key).decrypt(nonce, ciphertext, header)
    except InvalidTag as error:
        raise DecryptionError('Wrong password, or the message was changed') from error

    try:
        return plaintext.decode('utf-8')
    except UnicodeDecodeError as error:
        raise DecryptionError('The message is not valid text') from error


def main() -> int:
    parser = argparse.ArgumentParser(description='Encrypt text into emojis and back, compatible with the Stegoji web app.')
    parser.add_argument('command', choices=('encrypt', 'decrypt'))
    parser.add_argument('text', nargs='?', help='Message or emojis. Read from stdin when omitted.')
    args = parser.parse_args()

    text = args.text if args.text is not None else sys.stdin.read().rstrip('\n')
    password = os.environ.get('STEGOJI_PASSWORD') or getpass.getpass('Password: ')

    try:
        result = encrypt(text, password) if args.command == 'encrypt' else decrypt(text, password)
    except ValueError as error:
        print(f'stegoji: {error}', file=sys.stderr)
        return 1

    print(result)
    return 0


if __name__ == '__main__':
    sys.exit(main())
