import asyncio, json, subprocess
from pathlib import Path
import edge_tts, imageio_ffmpeg
OUT = Path(__file__).resolve().parents[4] / 'review-video-linkedin-v25'
OUT.mkdir(exist_ok=True)
EVENTS = [(0.15, 3.9, 'Portofolio yang bisa kamu masuki.'), (4.2, 7.9, 'Perbesar detailnya dengan dua jari.'), (8.2, 13.7, 'Tarik lacinya. Dorong, lalu lepaskan.'), (14.2, 18.7, 'Pilih map untuk membuka studi.'), (19.2, 23.7, 'Berkasnya bisa dibawa ke meja.'), (24.2, 27.8, 'Dashboard muncul dari layar monitor.'), (28.2, 31.8, 'Buka buku untuk melihat metode.'), (32.1, 35.8, 'Telepon untuk memilih pertanyaan.'), (36.2, 39.7, 'Suasananya juga bisa berubah.'), (40.3, 44.7, 'Cerah perlahan jadi mendung.'), (46.1, 50.7, 'Hujan tipis turun di kaca.'), (52.3, 57.8, 'Cahaya luar membiru. Lampu kantor tetap hangat.'), (58.1, 59.9, 'Jelajahi sendiri.')]
FF = imageio_ffmpeg.get_ffmpeg_exe()

def stamp(t):
    ms = round(t * 1000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f'00:{m:02}:{s:02},{ms:03}'

async def main():
    durations = []
    for i, (at, end, text) in enumerate(EVENTS):
        path = OUT / (f'voice-{i:02}-v2.mp3' if i in [0, 2, 7, 12] else f'voice-{i:02}.mp3')
        if not path.exists():
            await edge_tts.Communicate(text, voice='id-ID-GadisNeural', rate='-3%', pitch='-2Hz').save(str(path))
        trimmed = OUT / f'voice-trim-{i:02}.wav'
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', str(path), '-af', 'silenceremove=start_periods=1:start_duration=0.01:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_duration=0.01:start_threshold=-50dB,areverse', '-ar', '48000', str(trimmed)], check=True)
        info = subprocess.run([FF, '-hide_banner', '-i', str(trimmed)], capture_output=True, text=True).stderr
        import re
        match = re.search('Duration: (\\d+):(\\d+):([\\d.]+)', info)
        duration = int(match[1]) * 3600 + int(match[2]) * 60 + float(match[3])
        durations.append(duration)
        print(i, round(duration, 2), 'slot', round(end - at, 2), flush=True)
    import wave, numpy as np
    mixed = np.zeros((60 * 48000, 2), dtype=np.float64)
    captions = []
    for i, ((at, end, text), duration) in enumerate(zip(EVENTS, durations)):
        if duration > end - at:
            raise RuntimeError(f'Sentence {i} too long: {duration}')
        with wave.open(str(OUT / f'voice-trim-{i:02}.wav'), 'rb') as wav:
            assert wav.getframerate() == 48000 and wav.getsampwidth() == 2
            clip = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2').reshape(-1, wav.getnchannels()).astype(np.float64)
        if clip.shape[1] == 1:
            clip = np.repeat(clip, 2, axis=1)
        fade = min(576, len(clip) // 2)
        clip[:fade] *= np.linspace(0, 1, fade)[:, None]
        clip[-fade:] *= np.linspace(1, 0, fade)[:, None]
        start = round(at * 48000)
        mixed[start:start + len(clip)] += clip
        captions.append(f'{i + 1}\n{stamp(at)} --> {stamp(at + duration)}\n{text}')
    with wave.open(str(OUT / 'voice-60s.wav'), 'wb') as wav:
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(48000)
        wav.writeframes(np.clip(mixed, -32767, 32767).astype('<i2').tobytes())
    (OUT / 'subtitles.srt').write_text('\n\n'.join(captions) + '\n', encoding='utf-8')
    (OUT / 'voice-script.json').write_text(json.dumps(dict(voice='id-ID-GadisNeural', synthetic=True, events=EVENTS, durations=durations), ensure_ascii=False, indent=2), encoding='utf-8')
asyncio.run(main())
