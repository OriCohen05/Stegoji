# Stegoji

High School Cyber Project

Stegoji was developed as a high school cyber project. It aims to explore the concepts of encryption, steganography, and their practical implementation in Python. The project serves as an educational tool for understanding fundamental cryptography principles in a fun and engaging way.

Stegoji turns a message into a string of emojis that only someone with the password can read back, so it can be pasted into any chat.

## Features

- AES-256-GCM encryption with a key derived from a shared password (scrypt)
- Works with any text: every language, punctuation and emojis
- Detects a wrong password or a changed message
- Runs fully in the browser, plus a compatible Python command-line tool

## How it works

Everything runs in the browser. Nothing is sent to a server.

1. The sender and receiver agree on a password (at least 8 characters) in person.
2. The sender types a message and the password, presses **Encrypt**, and copies the emojis into any chat.
3. The receiver pastes the emojis, types the same password, and presses **Decrypt**.

Under the hood, the password and a random 16-byte salt go through scrypt (N=2^15, r=8, p=1) to make a 256-bit key,
and the message is encrypted with AES-256-GCM. Every byte of the result is written as one of 256 emojis:

```
version (1) | salt (16) | nonce (12) | ciphertext | auth tag (16)
```

A wrong password or a changed emoji makes decryption fail instead of producing garbage.

## Running the web app

```bash
cd client/stegoji
npm install
npm start
```

`npm run build` produces a static site in `client/stegoji/build` that can be hosted anywhere over HTTPS
(the browser only allows Web Crypto on HTTPS or localhost).

## Command line

`cli/stegoji.py` uses the same format, so messages move freely between it and the web app.

```bash
cd cli
pip install -r requirements.txt
python stegoji.py encrypt "meet at 9"
python stegoji.py decrypt "😂🥩😟…"
```

The password is asked for without echoing, or read from the `STEGOJI_PASSWORD` environment variable.
