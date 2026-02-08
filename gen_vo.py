"""Regenerate shorter, punchier Hollywood-style voice-overs via ElevenLabs v3"""
import fal_client
import requests
import os
import struct
import concurrent.futures

OUT = os.path.join(os.path.dirname(__file__), "public")

# Short, punchy, cinematic texts — Hollywood ad style
VOICES = [
    {
        "name": "vo-intro",
        "text": "Bio360. Where science meets precision.",
        "voice": "Daniel",
        "speed": 1.0,
        "style": 0.45,
    },
    {
        "name": "vo-daily",
        "text": "Daily Extra Formula. Sixty billion active cultures. Fifteen probiotic strains. Complete gut health.",
        "voice": "Daniel",
        "speed": 1.0,
        "style": 0.35,
    },
    {
        "name": "vo-brain",
        "text": "Brain Support Formula. Science-backed strains, B vitamins, and green tea extract. For cognitive clarity.",
        "voice": "Daniel",
        "speed": 1.0,
        "style": 0.35,
    },
    {
        "name": "vo-women",
        "text": "Women's Formula. Fifty billion bacteria, cranberry extract, and vitamin D. Designed for women.",
        "voice": "Daniel",
        "speed": 1.0,
        "style": 0.35,
    },
    {
        "name": "vo-kids",
        "text": "Kids Formula. Berry chewables with fifteen probiotics and vitamins C and D3. Growing immunity.",
        "voice": "Daniel",
        "speed": 1.0,
        "style": 0.35,
    },
    {
        "name": "vo-outro",
        "text": "Bio360. Science you can trust.",
        "voice": "Daniel",
        "speed": 0.9,
        "style": 0.55,
    },
]


def get_mp3_duration(filepath):
    size = os.path.getsize(filepath)
    with open(filepath, "rb") as f:
        data = f.read()
    offset = 0
    if data[:3] == b"ID3":
        tag_size = (
            ((data[6] & 0x7F) << 21)
            | ((data[7] & 0x7F) << 14)
            | ((data[8] & 0x7F) << 7)
            | (data[9] & 0x7F)
        )
        offset = tag_size + 10
    while offset < len(data) - 4:
        if data[offset] == 0xFF and (data[offset + 1] & 0xE0) == 0xE0:
            header = struct.unpack(">I", data[offset : offset + 4])[0]
            version = (header >> 19) & 3
            layer = (header >> 17) & 3
            br_idx = (header >> 12) & 0xF
            br_table = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
            if version == 3 and layer == 1 and 0 < br_idx < 15:
                bitrate = br_table[br_idx] * 1000
                audio_size = size - offset
                return audio_size * 8 / bitrate
            break
        offset += 1
    return size * 8 / 128000


def generate_vo(v):
    try:
        result = fal_client.run(
            "fal-ai/elevenlabs/tts/eleven-v3",
            arguments={
                "text": v["text"],
                "voice": v["voice"],
                "speed": v["speed"],
                "style": v["style"],
                "stability": 0.55,
                "similarity_boost": 0.82,
                "language_code": "en",
            },
        )
        audio_url = result["audio"]["url"]
        filepath = os.path.join(OUT, v["name"] + ".mp3")
        r = requests.get(audio_url, timeout=60)
        with open(filepath, "wb") as f:
            f.write(r.content)
        dur = get_mp3_duration(filepath)
        frames = int(dur * 30)
        print(f"  OK: {v['name']}.mp3 -> {dur:.2f}s ({frames}f)")
        return v["name"], dur
    except Exception as e:
        print(f"  FAIL: {v['name']} -> {e}")
        return v["name"], 0


if __name__ == "__main__":
    print("=" * 55)
    print("ElevenLabs v3 — Short Punchy Hollywood VOs")
    print("=" * 55)

    results = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
        futures = {executor.submit(generate_vo, v): v["name"] for v in VOICES}
        for future in concurrent.futures.as_completed(futures):
            name, dur = future.result()
            results[name] = dur

    # Print timing plan
    print("\n" + "=" * 55)
    print("TIMING PLAN (at 30fps):")
    print("=" * 55)
    
    # Calculate scene layout
    FPS = 30
    FADE = 15  # crossfade frames
    BREATH = 0.6  # seconds of breathing room before VO starts
    
    order = ["vo-intro", "vo-daily", "vo-brain", "vo-women", "vo-kids", "vo-outro"]
    
    cursor = 0  # global frame position
    for name in order:
        dur_s = results.get(name, 3.0)
        dur_f = int(dur_s * FPS)
        vo_start_in_scene = int(BREATH * FPS)  # VO starts after brief pause
        scene_dur = vo_start_in_scene + dur_f + int(0.8 * FPS)  # + tail breathing
        
        print(f"  {name:15s}: scene_start={cursor:4d}f, scene_dur={scene_dur:4d}f, "
              f"vo_at={cursor + vo_start_in_scene:4d}f, vo_dur={dur_f:3d}f ({dur_s:.2f}s)")
        cursor += scene_dur - FADE  # subtract crossfade overlap
    
    total_frames = cursor + FADE  # add back last fade
    total_s = total_frames / FPS
    print(f"\n  Total: {total_frames}f = {total_s:.1f}s")
    print("=" * 55)
