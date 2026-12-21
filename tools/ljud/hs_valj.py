"""HOTEL TYCOON: PIXEL RESORT — efterbehandling, val och kodning till spelet. Ingen GPU.
Kopia av dino-zoo-tycoon-1.1/tools/ljud/dz_valj.py.

  venv-ace/Scripts/python hs_valj.py auto       trimma + mät alla varianter, välj bästa, koda sfx och musik,
                                                manifest.json, README, kontroll
  venv-ace/Scripts/python hs_valj.py koda gnagg=2 klick=1 ...   tvinga ett val (sedan manifest + kontroll)
  venv-ace/Scripts/python hs_valj.py musik stall=1
  venv-ace/Scripts/python hs_valj.py kontroll   längd, nivå och klipp för de kodade filerna
Ingen lyssnar: valet görs på mått (tystnad, längd, klipp, sömmen i musiken).
Effekterna jämnas till ungefär samma ljudstyrka (RMS i den hörbara delen), toppar högst -1,5 dBFS före AAC och
högst -1 dBFS efter.
"""
import os
import sys
import re
import json
import glob
import shutil
import subprocess

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt, stft

ROT = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(ROT, "ut", "sfx", "raw")
PROC = os.path.join(ROT, "ut", "sfx", "proc")
MUS = os.path.join(ROT, "ut", "musik")
SPEL = os.environ.get("MT_SPEL", os.path.normpath(os.path.join(ROT, "..", "..", "spel", "audio")))
FFMPEG = shutil.which("ffmpeg") or (r"C:\Users\palss\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft"
                                     r".Winget.Source_8wekyb3d8bbwe\ffmpeg-9.0.1-full_build\bin\ffmpeg.exe")

# musik: (slinga?, min s, max s)
LATAR = {"stall": (True, 60.0, 90.0), "bana": (True, 50.0, 90.0), "tavling": (True, 50.0, 90.0)}
# sfx: (minsta önskade längd, längsta längd) i s
LANGD = {"klick": (0.03, 0.15), "oppna": (0.1, 0.5), "stang": (0.1, 0.5), "nej": (0.2, 0.7), "pling": (0.3, 1.0),
         "hjarta": (0.3, 0.9), "gnagg": (0.8, 2.0), "frust": (0.3, 1.0), "hovar": (0.4, 1.2), "galopp": (0.8, 1.6),
         "hopp": (0.3, 0.9), "landa": (0.2, 0.7), "riv": (0.4, 1.2), "ho": (0.3, 0.9), "mums": (0.3, 1.0),
         "borste": (0.3, 0.9), "grep": (0.3, 0.9), "vatten": (0.4, 1.2), "bygg": (0.5, 1.4), "mynt": (0.15, 0.6),
         "kop": (0.3, 0.9), "gava": (0.5, 1.4), "niva": (1.2, 2.6), "fanfar": (1.2, 2.8), "applad": (1.0, 2.6)}
NYA = list(LANGD)
TOPP = 10 ** (-1.5 / 20)   # -1,5 dBFS: marginal för AAC, så att inget klipper efter kodningen
MAL_RMS = -16.0            # dBFS i den hörbara delen: effekterna låter ungefär lika starka
AAC_TAK = -1.0             # toppen efter kodningen får vara högst så här (dBFS)
FLERA = {"tyst": 60, "live": 50}
OPT = {"bygg": FLERA, "hovar": FLERA, "galopp": FLERA, "applad": FLERA, "ho": FLERA, "borste": FLERA, "vatten": FLERA,
       "gava": {"tyst": 48, "live": 50}, "kop": {"tyst": 48, "live": 50}, "niva": {"tyst": 45, "live": 50},
       "fanfar": {"tyst": 45, "live": 50}, "gnagg": {"tyst": 48, "live": 50}, "pling": {"tyst": 45}, "mynt": {"tyst": 45},
       "hjarta": {"tyst": 45}, "nej": {"tyst": 45}, "frust": {"tyst": 45}, "oppna": {"tyst": 42}, "stang": {"tyst": 42}}


def hp(x, sr, f=40):
    return sosfiltfilt(butter(2, f, "highpass", fs=sr, output="sos"), x, axis=0)


def env_db(x, sr, w=0.01):
    n = int(w * sr)
    m = len(x) // n
    e = np.sqrt(np.mean(x[: m * n].reshape(m, n) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(e + 1e-12), n


def behandla(x, sr, maxs, opt=None):
    opt = opt or {}
    x = x.astype(np.float64)
    x = x.mean(axis=1) if x.ndim == 2 else x
    x = hp(x - x.mean(), sr)
    thr = 0.10 * np.max(np.abs(x))          # anslaget direkt: ingen tystnad före ljudet
    i = int(np.argmax(np.abs(x) > thr))
    x = x[max(0, i - int(0.004 * sr)):]
    e, n = env_db(x, sr)
    live = np.where(e > e.max() - opt.get("live", 42))[0]
    end = min(len(x), (live[-1] + 1) * n if len(live) else len(x), int(maxs * sr))
    pk = int(np.argmax(e))
    tyst = e < e.max() - opt.get("tyst", 35)
    run = 0
    for j in range(pk, len(e)):
        run = run + 1 if tyst[j] else 0
        if run * n >= 0.12 * sr:
            end = min(end, (j - run + 1) * n + int(0.03 * sr))
            break
    y = x[:end].copy()
    f = int(min(0.15, 0.3 * end / sr) * sr)
    if f > 1:
        y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    fi = int(0.002 * sr)
    y[:fi] *= np.linspace(0, 1, fi)
    return niva(y, sr)


def niva(y, sr):
    """Jämna ljudstyrkan: RMS i den hörbara delen till MAL_RMS, men toppen aldrig över TOPP."""
    e, n = env_db(y, sr)
    hor = e > e.max() - 30
    rms = np.sqrt(np.mean(np.concatenate([y[i * n:(i + 1) * n] for i in np.where(hor)[0]]) ** 2)) if hor.any() else 0
    g = 10 ** ((MAL_RMS - 20 * np.log10(rms + 1e-9)) / 20)
    m = np.max(np.abs(y)) or 1.0
    g = min(g, TOPP / m)
    return (y * g).astype(np.float32)


def matt(raw, y, sr):
    r = raw.mean(axis=1) if raw.ndim == 2 else raw
    e2, _ = env_db(y, sr, 0.01)
    f, t, Z = stft(y, sr, nperseg=1024)
    P = np.abs(Z) ** 2 + 1e-12
    cent = float(np.median(np.sum(f[:, None] * P, axis=0) / np.sum(P, axis=0)))
    return {"sek": round(len(y) / sr, 3), "raw_topp": round(float(np.max(np.abs(r))), 3),
            "raw_rms_db": round(float(20 * np.log10(np.sqrt(np.mean(r ** 2)) + 1e-9)), 1),
            "centroid_hz": int(cent), "anslag": int(np.sum((np.diff(e2) > 8) & (e2[1:] > e2.max() - 25))),
            "tyst_andel": round(float(np.mean(e2 < e2.max() - 40)), 2)}


def poang(nm, d):
    mins, maxs = LANGD[nm]
    p = -2.0 * d["tyst_andel"]
    p -= 3.0 * max(0.0, mins - d["sek"])          # för kort: troligen bara en knäpp
    p += 0.5 * min(1.0, d["sek"] / maxs)
    if d["raw_rms_db"] < -45:                       # nästan tyst rådata
        p -= 10
    return round(p, 2)


def analys():
    os.makedirs(PROC, exist_ok=True)
    alla = {}
    for p in sorted(glob.glob(os.path.join(RAW, "*.wav"))):
        b = os.path.basename(p)[:-4]
        nm, k = b.rsplit("_", 1)
        if nm not in LANGD:
            continue
        raw, sr = sf.read(p)
        y = behandla(raw, sr, LANGD[nm][1], OPT.get(nm))
        sf.write(os.path.join(PROC, b + ".wav"), y, sr, subtype="PCM_16")
        d = matt(raw, y, sr)
        d["poang"] = poang(nm, d)
        alla[b] = d
        print(b, d)
    json.dump(alla, open(os.path.join(ROT, "ut", "sfx", "matt.json"), "w"), indent=1)
    best = {}
    for b, d in alla.items():
        nm, k = b.rsplit("_", 1)
        if nm not in best or d["poang"] > best[nm][1]:
            best[nm] = (k, d["poang"])
    print("FÖRSLAG:", " ".join(f"{n}={k}" for n, (k, _) in best.items()))
    return {n: k for n, (k, _) in best.items()}


def ff(args):
    subprocess.run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error"] + args, check=True)


def aac(src, dst, kanaler, br, extra=()):
    """Koda till AAC; blir toppen efter kodningen över -0,3 dBFS sänks nivån och filen kodas om (inget klipp)."""
    gain = 0.0
    for _ in range(4):
        af = ["-af", f"volume={gain:.2f}dB"] if gain else []
        ff(["-i", src] + af + ["-ac", str(kanaler)] + list(extra) + ["-c:a", "aac", "-b:a", br, "-movflags", "+faststart", dst])
        mx = mat_fil(dst)[2]
        if mx <= AAC_TAK:
            return gain
        gain -= mx - AAC_TAK + 0.3
    return gain


def koda(par):
    ut = os.path.join(SPEL, "sfx")
    os.makedirs(ut, exist_ok=True)
    for s in par:
        nm, k = s.split("=")
        src = os.path.join(PROC, f"{nm}_{k}.wav")
        br = "96k"
        dst = os.path.join(ut, f"{nm}.m4a")
        g = aac(src, dst, 1, br, ("-ar", "44100"))
        print("kodad", nm, k, os.path.getsize(dst), "byte", f"(nivå {g:+.1f} dB)" if g else "")


# ---------------- musik ----------------
def kroma(m, sr, hop):
    f, t, Z = stft(m, sr, nperseg=4096, noverlap=4096 - hop, boundary=None, padded=False)
    P = np.abs(Z) ** 2
    ok = (f > 60) & (f < 4000)
    pc = (np.round(12 * np.log2(f[ok] / 440.0)) % 12).astype(int)
    C = np.zeros((12, P.shape[1]))
    for k in range(12):
        C[k] = P[ok][pc == k].sum(axis=0)
    C = np.log1p(C / (C.mean() + 1e-12))
    return C / (np.linalg.norm(C, axis=0, keepdims=True) + 1e-9)


def forsta_ton(x, sr):
    m = x.mean(axis=1) if x.ndim == 2 else x
    e, n = env_db(m, sr, 0.01)
    return max(0, int(np.argmax(e > e.max() - 35)) * n - int(0.01 * sr))


def slinga(x, sr, min_s, max_s, fonster_s=4.0, cf_s=0.8):
    """Slinga som börjar vid första tonen och slutar där de följande fonster_s s liknar början mest
    (ackord + anslag), med längden mellan min_s och max_s. Korsövertoning cf_s."""
    m = x.mean(axis=1)
    hop = int(0.02 * sr)
    C = kroma(m, sr, hop)
    f, _ = env_db(m, sr, 0.02)
    on = np.maximum(np.diff(f, prepend=f[0]), 0)
    n = min(C.shape[1], len(on))
    C, on = C[:, :n], on[:n]
    st = forsta_ton(x, sr)
    a = st // hop
    W = int(fonster_s / 0.02)
    refC = C[:, a: a + W]
    refO = on[a: a + W]
    refO = (refO - refO.mean()) / (refO.std() + 1e-9)
    lo = a + int(min_s / 0.02)
    hi = min(a + int(max_s / 0.02), n - W - int(cf_s / 0.02) - 1)
    if hi <= lo:
        raise ValueError(f"för kort för en slinga på {min_s}-{max_s} s ({len(m) / sr:.1f} s)")
    best, bi = -9, lo
    for i in range(lo, hi):
        cc = float(np.mean(np.sum(refC * C[:, i: i + W], axis=0)))
        o = on[i: i + W]
        o = (o - o.mean()) / (o.std() + 1e-9)
        sc = cc + 0.5 * float(np.mean(refO * o))
        if sc > best:
            best, bi = sc, i
    en = st + (bi - a) * hop
    cf = int(cf_s * sr)
    y = x[st:en].copy()
    t = np.linspace(0, np.pi / 2, cf)[:, None]
    y[:cf] = y[:cf] * np.sin(t) + x[en: en + cf] * np.cos(t)
    return y, st / sr, en / sr, best


def jingel(x, sr, min_s, max_s):
    """Engångslåt: börja vid första tonen, sluta när det klingat ut (högst max_s), mjuk uttoning."""
    m = x.mean(axis=1)
    e, n = env_db(m, sr, 0.01)
    a = forsta_ton(x, sr)
    live = np.where(e > e.max() - 45)[0]
    b = min(len(x), (live[-1] + 1) * n if len(live) else len(x), a + int(max_s * sr))
    y = x[a:b].copy()
    f = int(min(0.9, 0.2 * len(y) / sr) * sr)
    y[-f:] *= (np.cos(np.linspace(0, np.pi / 2, f)) ** 2)[:, None]
    return y, a / sr, b / sr, 0.0


def lat(nm, p):
    x, sr = sf.read(p)
    x = x if x.ndim == 2 else np.stack([x, x], axis=1)
    x = hp(x, sr)
    loop, mn, mx = LATAR[nm]
    y, a, b, r = slinga(x, sr, mn, mx) if loop else jingel(x, sr, mn, mx)
    return y, sr, a, b, r, x


def musik_poang(nm, p):
    try:
        y, sr, a, b, r, x = lat(nm, p)
    except Exception as ex:
        print(f"  {os.path.basename(p)}: gick inte ({ex})")
        return -99
    m = y.mean(axis=1)
    e, _ = env_db(m, sr, 0.5)
    tyst = int(np.sum(e < e.max() - 30))
    sprid = float(np.std(e[2:-2])) if len(e) > 6 else 0.0
    klipp = int(np.sum(np.abs(x) > 0.99))
    rms = float(20 * np.log10(np.sqrt(np.mean(m ** 2)) + 1e-9))
    loop, mn, mx = LATAR[nm]
    sek = len(y) / sr
    if loop:
        p_ = r - 0.05 * tyst - 0.05 * max(0.0, sprid - 3)
    else:
        p_ = -abs(min(0.0, sek - mn)) - 0.1 * tyst
    p_ -= 0.2 if klipp > 100 else 0
    p_ -= 10 if rms < -40 else 0
    print(f"  {os.path.basename(p)}: {sek:.1f} s, söm {r:.3f}, tysta halvsek {tyst}, spridning {sprid:.2f} dB, "
          f"klipp {klipp}, rms {rms:.1f} dB -> {p_:.3f}")
    return p_


def musik(par):
    ut = os.path.join(SPEL, "music")
    os.makedirs(ut, exist_ok=True)
    info = {}
    for s in par:
        nm, k = s.split("=")
        y, sr, a, b, r, _ = lat(nm, os.path.join(MUS, f"{nm}_{k}.wav"))
        y = (y / (np.max(np.abs(y)) or 1) * TOPP).astype(np.float32)
        tmp = os.path.join(MUS, f"{nm}_{k}_klar.wav")
        sf.write(tmp, y, sr, subtype="PCM_16")
        dst = os.path.join(ut, f"{nm}.m4a")
        aac(tmp, dst, 2, "128k")
        info[nm] = {"variant": k, "fran_s": round(a, 2), "till_s": round(b, 2), "som": round(r, 3),
                    "sek": round(len(y) / sr, 2), "byte": os.path.getsize(dst)}
        print("musik", nm, info[nm])
    return info


# ---------------- kontroll och README ----------------
def mat_fil(p):
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", p, "-af", "volumedetect", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    dur = re.search(r"Duration: (\d+):(\d+):([\d.]+)", r)
    sek = int(dur.group(1)) * 3600 + int(dur.group(2)) * 60 + float(dur.group(3)) if dur else 0.0
    mean = re.search(r"mean_volume: (-?[\d.]+) dB", r)
    mx = re.search(r"max_volume: (-?[\d.]+) dB", r)
    return sek, float(mean.group(1)) if mean else -99.0, float(mx.group(1)) if mx else -99.0


def kontroll():
    fel = []
    for nm, (mins, maxs) in LANGD.items():
        p = os.path.join(SPEL, "sfx", nm + ".m4a")
        if not os.path.exists(p):
            fel.append(f"saknas sfx/{nm}")
            continue
        sek, mean, mx = mat_fil(p)
        v = []
        if mx < -20 or mean < -50:
            v.append("TYST")
        if mx > AAC_TAK + 0.05:
            v.append("KLIPPER")
        if sek > maxs + 0.1:
            v.append("FÖR LÅNG")
        if sek < 0.5 * mins:
            v.append("FÖR KORT")
        print(f"sfx/{nm:10s} {sek:6.2f} s  medel {mean:6.1f} dB  topp {mx:5.1f} dB  {' '.join(v)}")
        fel += [f"sfx/{nm}: {x}" for x in v]
    for nm, (loop, mn, mx_) in LATAR.items():
        p = os.path.join(SPEL, "music", nm + ".m4a")
        if not os.path.exists(p):
            fel.append(f"saknas music/{nm}")
            continue
        sek, mean, mx = mat_fil(p)
        v = []
        if mx < -20 or mean < -45:
            v.append("TYST")
        if mx > AAC_TAK + 0.05:
            v.append("KLIPPER")
        if not (mn - 0.5 <= sek <= mx_ + 1.0):
            v.append("FEL LÄNGD")
        print(f"music/{nm:8s} {sek:6.2f} s  medel {mean:6.1f} dB  topp {mx:5.1f} dB  {' '.join(v)}")
        fel += [f"music/{nm}: {x}" for x in v]
    print("FEL:", "; ".join(fel) if fel else "inga")
    return fel


def readme():
    sys.path.insert(0, ROT)
    from hs_promptar import LJUD
    from gen_hs_musik import LATAR as MPROMPT
    rad = ["# Ljud i Horse Stable: Pixel Ranch", "",
           "Effekterna och musiken är gjorda med vår lokala AI på grafikkortet: **Stable Audio Open 1.0** för effekterna "
           "och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.", "",
           "Varje effekt genererades i tre varianter och varje låt i två. Den bästa valdes på mått (ingen tystnad, rätt "
           "längd, inga klipp, sömmen i slingan). Effekterna är trimmade, jämnade till ungefär samma ljudstyrka och "
           "kodade som mono AAC 96 kbit/s; musiken är stereo AAC 128 kbit/s, klippt där ackorden och takten liknar "
           "början och korsövertonad, så att den går att loopa. Inga toppar över -1 dBFS.", "",
           "`manifest.json` listar filerna (relativa sökvägar).", "",
           "## Musik (music/)", "", "| Fil | Längd | Prompt |", "|---|---|---|"]
    for nm in LATAR:
        p = os.path.join(SPEL, "music", nm + ".m4a")
        if os.path.exists(p):
            rad.append(f"| music/{nm}.m4a | {mat_fil(p)[0]:.1f} s (slinga) | {MPROMPT[nm][0]} |")
    rad += ["", "## Effekter (sfx/)", "", "| Fil | Längd | Prompt |", "|---|---|---|"]
    for nm in LJUD:
        p = os.path.join(SPEL, "sfx", nm + ".m4a")
        if os.path.exists(p):
            rad.append(f"| sfx/{nm}.m4a | {mat_fil(p)[0]:.2f} s | {LJUD[nm][0]} |")
    rad += ["", "Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).", ""]
    open(os.path.join(SPEL, "README.md"), "w", encoding="utf-8").write("\n".join(rad))
    print("README skriven")


def manifest():
    m = {"music": {}, "sfx": {}}
    for nm in LATAR:
        if os.path.exists(os.path.join(SPEL, "music", nm + ".m4a")):
            m["music"][nm] = f"music/{nm}.m4a"
    for nm in LANGD:
        if os.path.exists(os.path.join(SPEL, "sfx", nm + ".m4a")):
            m["sfx"][nm] = f"sfx/{nm}.m4a"
    with open(os.path.join(SPEL, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(m, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("manifest:", len(m["music"]), "låtar,", len(m["sfx"]), "effekter")


def auto():
    val = analys()
    saknas = [n for n in LANGD if n not in val]
    if saknas:
        print("SAKNAR RÅDATA:", " ".join(saknas))
    koda([f"{n}={k}" for n, k in val.items()])
    par = []
    for nm in LATAR:
        kand = sorted(glob.glob(os.path.join(MUS, f"{nm}_[0-9].wav")))
        if not kand:
            print("SAKNAS musik", nm)
            continue
        bast = max(kand, key=lambda p: musik_poang(nm, p))
        par.append(f"{nm}={os.path.basename(bast)[:-4].rsplit('_', 1)[1]}")
    print("MUSIKVAL:", " ".join(par))
    info = musik(par)
    json.dump({"sfx": val, "musik": info}, open(os.path.join(ROT, "ut", "val.json"), "w"), indent=1)
    manifest()
    readme()
    fel = kontroll()
    return 1 if fel else 0


if __name__ == "__main__":
    c = sys.argv[1] if len(sys.argv) > 1 else ""
    if c == "auto":
        sys.exit(auto())
    elif c == "analys":
        analys()
    elif c == "koda":
        koda(sys.argv[2:])
        manifest()
        sys.exit(1 if kontroll() else 0)
    elif c == "musik":
        musik(sys.argv[2:])
        manifest()
    elif c == "kontroll":
        sys.exit(1 if kontroll() else 0)
    elif c == "readme":
        manifest()
        readme()
    else:
        print(__doc__)
