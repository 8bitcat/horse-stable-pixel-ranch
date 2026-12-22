# s8: mäter slagen i musiken till dressyren. python tools/takt.py spel/audio/music/tavling.m4a 87
# Tävlingslåten har pulsen 174 slag/min; dressyren går på varannan (87), som har de starkaste anslagen och 6 ms spridning.
# Spektralt flöde (onset) → tempo med autokorrelation → slagföljning med dynamisk programmering (Ellis 2007).
# Skriver {bpm, langd, slag[]} som JSON. Kräver ffmpeg och numpy. Resultatet klistras in i D.DRESSYR i spel/js/data.js.
import subprocess, sys, json
import numpy as np
SR, HOP = 22050, 256
FPS = SR / HOP
def onset(path):
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32); n = 1024; w = np.hanning(n)
    S = np.log1p(np.abs(np.array([np.fft.rfft(x[i * HOP:i * HOP + n] * w) for i in range((len(x) - n) // HOP)])) * 10)
    f = np.maximum(0, np.diff(S, axis=0)).sum(axis=1); f -= np.convolve(f, np.ones(16) / 16, 'same'); f = np.maximum(f, 0)
    return f / f.std(), len(x) / SR
def tempo(e, lo=70, hi=170):
    ac = np.correlate(e - e.mean(), e - e.mean(), 'full')[len(e) - 1:]
    best = max((ac[int(FPS * 60 / b)], b) for b in np.arange(lo, hi, 0.1)); return best[1]
def slag(e, bpm, alfa=400):
    P = FPS * 60 / bpm; N = len(e); C = e.copy(); bak = np.full(N, -1)
    for t in range(N):
        lo, hi = int(t - 2 * P), int(t - P / 2)
        if hi <= 0: continue
        tau = np.arange(max(0, lo), hi); v = C[tau] - alfa * np.log((t - tau) / P) ** 2; k = int(np.argmax(v)); C[t] = e[t] + v[k]; bak[t] = tau[k]
    t = int(np.argmax(C[-int(P):]) + N - int(P)); b = []
    while t >= 0: b.append(t); t = bak[t]
    return np.array(b[::-1]) / FPS
if __name__ == '__main__':
    e, langd = onset(sys.argv[1]); bpm = float(sys.argv[2]) if len(sys.argv) > 2 else tempo(e); s = slag(e, bpm)
    print(json.dumps({ 'bpm': round(60 / float(np.diff(s).mean()), 2), 'langd': round(langd, 3), 'slag': [round(float(v), 3) for v in s] }))
