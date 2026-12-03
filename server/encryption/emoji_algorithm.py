import random
import string

"""

Encryption based on the ASCII representation of the 'abc' letter & a random seed for shuffling the dict.
@author Yahel Braun

"""

MIN_SEED = 1
MAX_SEED = 10000

VARIATION_SELECTOR = "️"

emojis = [
    "\U0001F600", "\U0001F603", "\U0001F604", "\U0001F601", "\U0001F606",
    "\U0001F605", "\U0001F923", "\U0001F602", "\U0001F642", "\U0001F643",
    "\U0001F609", "\U0001F60A", "\U0001F607", "\U0001F970", "\U0001F60D",
    "\U0001F618", "\U0001F617", "\U0000263A", "\U0001F92A", "\U0001F929",
    "\U0001F61A", "\U0001F60B", "\U0001F61B", "\U0001F61C", "\U0001F911",
    "\U0001F917", "\U0001F92D", "\U0001F914", "\U0001F910", "\U0001F928",
    "\U0001F612", "\U0001F92B", "\U0001F610", "\U0001F611", "\U0001F636",
    "\U0001F60F", "\U0001F644", "\U0001F62C", "\U0001F925", "\U0001F614",
    "\U0001F62A", "\U0001F924", "\U0001F922", "\U0001F60C", "\U0001F634",
    "\U0001F637", "\U0001F912", "\U0001F915"
]


class DecryptionError(ValueError):
    pass


def shuffle_list(to_shuffle: list, seed: int):
    random_obj = random.Random(seed)
    return random_obj.sample(to_shuffle, len(to_shuffle))


def correct_data(data: str) -> str:
    data = data.lower()
    return ''.join(char for char in data if char in string.ascii_lowercase or char.isspace())


def encrypt(data: str) -> tuple[str, int]:
    data = correct_data(data)
    seed = random.randint(MIN_SEED, MAX_SEED)
    shuffled_emojis = shuffle_list(emojis, seed)
    encrypted_data = ''.join(
        ' ' if char.isspace() else shuffled_emojis[ord(char) - ord('a')] for char in data
    )
    return encrypted_data, seed


def decrypt(data: str, seed: int) -> str:
    shuffled_emojis = shuffle_list(emojis, seed)
    letter_by_emoji = {emoji: chr(index + ord('a')) for index, emoji in enumerate(shuffled_emojis[:26])}

    decrypted = []
    for char in data.replace(VARIATION_SELECTOR, ''):
        if char.isspace():
            decrypted.append(' ')
        elif char in letter_by_emoji:
            decrypted.append(letter_by_emoji[char])
        else:
            raise DecryptionError(f"'{char}' is not a Stegoji emoji")

    return ''.join(decrypted)


def main():
    tamper_key = 0  # 0 - for true decryption, any other unsigned integer - for false decryption

    data = input("Enter Text: ")

    encrypted_data, seed = encrypt(data)
    print(f'Encrypted data: {encrypted_data}')

    try:
        print(f'Decrypted data: {decrypt(encrypted_data, seed + tamper_key)}')
    except DecryptionError as error:
        print(f'Decryption failed: {error}')


if __name__ == '__main__':
    main()
