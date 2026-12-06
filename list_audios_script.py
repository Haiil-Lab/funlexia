import os

with open('audio_files.txt', 'w', encoding='utf-8') as f:
    for filename in os.listdir('src/assets/audios'):
        f.write(f"{filename}\n")
