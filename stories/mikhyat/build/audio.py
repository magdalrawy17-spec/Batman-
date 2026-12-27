"""Synthesized music bed + SFX stems for the 'al-mikhyat' horror short (music.wav, sfx.wav). Levels are set by mix.py."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 1355 / 30
N = int(DUR * SR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def env(n, a=0.005, r=0.2, sus=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
    return e

def lp(x, k):  # one-pole low-pass, k in (0,1)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += k * (x[i] - acc); y[i] = acc
    return y

def lp_fast(x, cutoff):
    # FFT brick-ish low-pass (fast, fine for beds)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N and j > i: buf[i:j] += sig[: j - i] * gain

midi = lambda m: 440 * 2 ** ((m - 69) / 12)

def pluck(f, dur=0.35, bright=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum((bright ** k) * np.sin(2 * np.pi * f * (k + 1) * t) / (k + 1) for k in range(6))
    return (s * env(n, 0.003, dur * 0.35)).astype(np.float32)
def brass(fs, dur):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        ph = 2 * np.pi * f * t + 0.003 * np.sin(2 * np.pi * 5 * t)
        s += sum(np.sin((k + 1) * ph) / (k + 1) ** 1.3 for k in range(8))
    a = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.15).clip(0)
    return lp_fast((s * a).astype(np.float32), 1800) / len(fs)
def drum(kind):
    if kind == "kick":
        n = int(0.35 * SR); t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t * 30)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)).astype(np.float32)
    n = int(0.18 * SR); t = np.arange(n) / SR
    s = rng.standard_normal(n) * np.exp(-t * 28) * 0.6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 20) * 0.5
    return hp_fast(s.astype(np.float32), 300)

# ---------------- music: low drone, heartbeat, sparse hijaz plucks ----------------
music = np.zeros(N, np.float32)
drone = sum(a * np.sin(2 * np.pi * f * t_all + 0.6 * np.sin(2 * np.pi * r * t_all)) for f, a, r in [(73.4, 1, .11), (110, .5, .07), (146.8, .25, .17), (155.6, .12, .23)])
drone = lp_fast(drone.astype(np.float32), 900) * np.minimum(1, t_all / 1.0)
place(music, drone, 0, 0.3)
hijaz = [62, 63, 66, 67, 69, 70, 72, 74]
phrase = [0, 1, 2, 1, 0, -1, 0, 3, 4, 3, 2, 1, 2, 0]
tt, k = 0.6, 0
while tt < DUR - 1:
    place(music, pluck(midi(hijaz[max(phrase[k % len(phrase)], 0)] - (0 if k % 7 else 12)), 1.6, 0.55), tt, 0.3)
    tt += [1.3, 0.65, 0.65, 2.0][k % 4]; k += 1
for a, b, step in [(13.7, 28.9, 0.85), (34.5, DUR, 0.75)]:     # heartbeat on the two scares
    tt = a
    while tt < b - 0.5:
        place(music, drum("kick"), tt, 0.6); place(music, drum("kick"), tt + 0.22, 0.4); tt += step

# ---------------- sfx ----------------
sfx = np.zeros(N, np.float32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def thunk(f0=90, d=0.3):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 14) + lp_fast(noise(d), 1200) * np.exp(-t * 30) * 0.5).astype(np.float32)
def rumble(d):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 160) * 3 * np.minimum(1, t / 0.15) * np.exp(-t / (d * 0.45))
    return s.astype(np.float32)
def crash(d=1.2):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n, np.float32)
    for k in range(14):
        tk = rng.uniform(0, d * 0.6); i = int(tk * SR); g = thunk(rng.uniform(60, 160), 0.35) * rng.uniform(0.3, 0.9)
        s[i:i + len(g)] += g[: n - i]
    s += lp_fast(noise(d), 2500) * np.exp(-t * 3) * 0.25
    return s
def cuckoo():
    out = []
    for f, d in [(740, 0.16), (587, 0.24)]:
        n = int(d * SR); t = np.arange(n) / SR
        out.append(np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.01) * np.exp(-t * 6)); out.append(np.zeros(int(0.06 * SR)))
    return np.concatenate(out).astype(np.float32)
def scrape(d=0.8):
    n = int(d * SR); t = np.arange(n) / SR
    s = noise(d) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t)) * np.sin(np.pi * t / d)
    s = hp_fast(lp_fast(s, 5000), 1500)
    ring = np.sin(2 * np.pi * 1870 * t) * np.exp(-t * 3) * 0.2
    return (s * 0.6 + ring).astype(np.float32)
def ting():
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(2093, 4), (3136, 6), (4186, 8)]) * 0.3).astype(np.float32)
def sting():
    n = int(2.0 * SR); t = np.arange(n) / SR
    low = np.sin(2 * np.pi * 41 * t) * np.exp(-t * 1.5) * 1.2
    hit = lp_fast(noise(2.0), 900) * np.exp(-t * 6) * 0.8
    stab = brass([midi(45), midi(48), midi(51)], 1.4); s = low + hit; s[: len(stab)] += stab * 2.2 * np.exp(-np.arange(len(stab)) / SR * 2)
    return s.astype(np.float32)
def creak(d=0.6, f0=140):
    n = int(d * SR); t = np.arange(n) / SR
    rate = f0 * (1 + 0.35 * np.sin(2 * np.pi * 1.3 * t / d))
    ph = np.cumsum(rate) / SR; pulses = (np.mod(ph, 1) < 0.08).astype(np.float32)
    s = lp_fast(pulses * (0.6 + 0.4 * rng.random(n).astype(np.float32)), 2200) * np.sin(np.pi * t / d)
    return hp_fast(s, 200) * 2.5
def snap():
    d = 0.5; n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 800) * np.exp(-t * 18) * 1.4 + np.pad(thunk(120, 0.4), (0, n - int(0.4 * SR))) * 0.6).astype(np.float32)
def splash(d=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 4000) * (np.exp(-t * 4) * np.minimum(1, t / 0.01)) + lp_fast(noise(d), 400) * np.exp(-t * 7) * 1.5
    return s.astype(np.float32)
def whoosh(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 1500) * np.sin(np.pi * t / d) ** 2 * 0.6).astype(np.float32)
def snore(d=1.1):
    n = int(d * SR); t = np.arange(n) / SR
    buzz = (np.mod(np.cumsum(60 + 25 * np.sin(np.pi * t / d)) / SR, 1) < 0.3).astype(np.float32)
    return (lp_fast(buzz * 0.5 + noise(d) * 0.15, 700) * np.sin(np.pi * t / d) ** 2).astype(np.float32)
def leaves(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(lp_fast(noise(d), 6000), 2500) * (0.3 + 0.3 * np.sin(2 * np.pi * 0.7 * t) ** 2) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4)).astype(np.float32)
def water(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 900) * 0.5 + hp_fast(lp_fast(noise(d), 3000), 1200) * 0.15 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t))).astype(np.float32)


F = lambda f: f / 30
def cricket(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > 0) * (np.sin(2 * np.pi * 1.7 * t) > 0.2) * 0.18).astype(np.float32)
def call(d=1.0, f0=520):
    n = int(d * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f0 * (1 - 0.25 * t / d) * (1 + 0.02 * np.sin(2 * np.pi * 6 * t))) / SR
    return ((np.sin(ph) + 0.4 * np.sin(2 * ph)) * np.sin(np.pi * t / d) ** 2 * 0.5).astype(np.float32)
def riser(d):
    n = int(d * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(90 * 2 ** (2.6 * t / d)) / SR
    s = sum(np.sin(ph * m) for m in (1, 1.06, 1.5)) / 3 + lp_fast(noise(d), 2000) * 0.5
    return (s * (t / d) ** 1.6).astype(np.float32)
def step(): return thunk(110, 0.12) * 0.7

place(sfx, cricket(10.9), 0, 0.5); place(sfx, water(15), 0, 0.3)
place(sfx, sting(), F(0), 0.35)
for i in range(7): place(sfx, step(), F(112) + i * 0.55, 0.6)
place(sfx, call(1.1), F(270), 0.8); place(sfx, call(0.8, 440), F(297), 0.7)
place(sfx, whoosh(0.5), F(328), 0.4)
for i in range(2): place(sfx, snore(1.1), F(332) + i * 1.35, 0.35)
place(sfx, whoosh(0.6), F(436), 0.7); place(sfx, splash(0.8), F(442), 0.35)
for f in (488, 524): place(sfx, creak(0.7, 90), F(f), 1.0)
place(sfx, riser(3.1), F(552), 0.7)
place(sfx, sting(), F(646), 1.0); place(sfx, call(1.2, 900), F(665), 0.6)
place(sfx, whoosh(0.5), F(686), 0.6)
place(sfx, ting(), F(750), 0.8); place(sfx, ting(), F(810), 0.9)
place(sfx, whoosh(0.6), F(836), 1.0); place(sfx, crash(1.0), F(838), 0.45)
for i in range(11): place(sfx, step(), F(884) + i * 0.2, 0.8)
place(sfx, creak(0.8, 130), F(914), 0.9)
place(sfx, ting(), F(995), 0.4)
place(sfx, whoosh(0.4), F(1036), 0.7)
place(sfx, riser(2.2), F(1096), 0.45); place(sfx, creak(0.9, 70), F(1127), 0.8)
place(sfx, sting(), F(1165), 0.6); place(sfx, call(0.9, 480), F(1222), 0.45)
place(sfx, cricket(3), F(1166), 0.4)
place(sfx, sting(), F(1319), 1.0)
def hoot():
    n = int(0.45 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 360 * t) * np.sin(np.pi * t / 0.45) ** 2 * 0.45).astype(np.float32)
def moo(d=1.4):
    n = int(d * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(105 - 18 * t / d) / SR
    return (lp_fast((sum(np.sin(ph * k) / k for k in range(1, 8))).astype(np.float32), 700) * np.sin(np.pi * t / d) * 0.5).astype(np.float32)
def bark():
    n = int(0.16 * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(420 - 900 * t) / SR
    return (lp_fast((np.sign(np.sin(ph)) * 0.4 + noise(0.16) * 0.3).astype(np.float32), 1600) * np.exp(-t * 18)).astype(np.float32)
for f in (48, 62, 1016): place(sfx, hoot(), F(f), 0.6)
place(sfx, moo(), F(150), 0.5)
for f in (125, 133, 200, 208, 884, 892, 1200, 1208, 1240): place(sfx, bark(), F(f), 0.55)

def stem(path, x):
    x = x / max(1.0, float(np.abs(x).max()))
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())

stem("music.wav", music); stem("sfx.wav", sfx)
print("ok", len(music) / SR)
