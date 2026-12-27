#!/usr/bin/env python3
"""Level-locked mix:  python3 mix.py voice.mp3 music.wav sfx.wav [out.wav]
Voice is untouched (unity gain). Music sits at -6 dB (50 %) of the voice's gated RMS, SFX at -6 dB
with peaks capped at 0.7x the voice peak. No ducking, no compression."""
import subprocess, sys, wave
import numpy as np

SR = 48000

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)

def gated_rms(x, win=0.4):
    n = int(win * SR)
    blocks = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, max(1, len(x) - n // 2), n // 4)])
    loud = blocks[blocks > 10 ** (-60 / 20)]
    if not len(loud): return 0.0
    loud = loud[loud > np.sqrt(np.mean(loud ** 2)) * 10 ** (-10 / 20)]   # relative gate, -10 dB
    return float(np.sqrt(np.mean(loud ** 2)))

def fit(x, n):
    out = np.zeros((n, 2)); m = min(n, len(x)); out[:m] = x[:m]; return out

db = lambda a: 20 * np.log10(max(a, 1e-9))

def main():
    if len(sys.argv) < 4: sys.exit(__doc__)
    voice = load(sys.argv[1]); n = len(voice)
    music, sfx = fit(load(sys.argv[2]), n), fit(load(sys.argv[3]), n)
    out = sys.argv[4] if len(sys.argv) > 4 else "mix_raw.wav"
    v, vp = gated_rms(voice), float(np.abs(voice).max())
    if v == 0: sys.exit("voice is silent")
    target = v * 0.5
    m = gated_rms(music)
    if m: music *= target / m
    s = gated_rms(sfx)
    if s:
        sfx *= target / s
        sfx = np.clip(sfx, -0.7 * vp, 0.7 * vp)
    print(f"voice {db(v):.1f} dBFS | music {db(gated_rms(music)) - db(v):+.1f} dB vs voice | "
          f"sfx {db(gated_rms(sfx)) - db(v):+.1f} dB vs voice, peak {np.abs(sfx).max() / vp:.2f}x voice peak")
    mix = voice + music + sfx
    peak = np.abs(mix).max()
    if peak > 0.98: mix *= 0.98 / peak          # one linear gain: ratios unchanged
    fade = int(0.04 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print("wrote", out)

if __name__ == "__main__":
    main()
