"""Write shots.yaml for this film from the cast pass and the voice B cues (prompts/shots.md, sheet.py format).

    .venv/bin/python channels/say-suppose/videos/<id>/shots_build.py

Shots are keyed to cast-pass sentence numbers, so a re-recorded narration only needs a re-run. A shot runs from its
first sentence's start to the next shot's start; the last ends with the narration. W(n, word) is the start of `word`
inside sentence n (narration.words.json), so labels land on the word that says the number.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import yaml

V = Path(__file__).resolve().parent
LINES = yaml.safe_load((V / "cast-pass.yaml").read_text())["lines"]
CUES = json.loads((V / "audio/cues_b.json").read_text())
WORDS = json.loads((V / "audio/narration.words.json").read_text())
assert len(CUES["cues"]) == len(LINES), (len(CUES["cues"]), len(LINES))
START = {i + 1: c["start"] for i, c in enumerate(CUES["cues"])}
END = {i + 1: c["end"] for i, c in enumerate(CUES["cues"])}


def T(n: int, f: float = 0.0) -> float:
    return round(START[n] + f, 2)


def E(n: int) -> float:
    return round(END[n], 2)


def W(n: int, word: str) -> float:
    w0 = word.lower()
    for w in WORDS:
        if START[n] - 0.08 <= w["start"] <= END[n] + 0.05 and re.sub(r"[^a-z]", "", w["word"].lower()).startswith(w0):
            return round(w["start"], 2)
    return T(n, 0.2)


MIX = ["office", "salary", "gent", "packer", "office", "salary", "gent", "office"]
D = "cast/pieces/bodybuilder_"
DOOR = [0.457, 0.4, 0.643, 0.75]  # the closed train door on platform/close.png, plate fractions


def c(who, x, y, *acts, focus=None):
    m = {"who": who, "at": [x, y], "acts": [{"act": "idle"}, *acts]}
    if focus is not None:
        m["focus"] = focus
    return m


def re_(mood, at, act="react"):
    return {"act": act, "mood": mood, "at": at}


def talk(n):
    return {"act": "talk", "at": T(n), "to": E(n)}


def lab(kind, text, says, at, to=None, **k):
    d = {"kind": kind, "text": text, "says": says, "at": at}
    if to:
        d["to"] = to
    d.update(k)
    return d


def cam(move, z0, z1, fx=640, fy=420):
    return {"move": move, "z": [z0, z1], "focus": [fx, fy]}


S = []  # (first sentence, shot fields)


def shot(n, **f):
    S.append((n, f))


# ---- 1 Cold open: the circle on the platform --------------------------------------------------------------------
shot(1, type="wide", set="platform", angle="high", camera=cam("push", 1.05, 1.35, 560, 470), mood="cool", letterbox="scope",
     cast=[c("scarf", 560, 560, re_("shocked", T(1, 0.3)), {"act": "look", "at": T(3)})],
     crowd=[{"band": "back", "n": 18, "speed": 0, "seed": 3, "kinds": MIX}, {"band": "front", "n": 10, "speed": 0, "seed": 9, "kinds": MIX}],
     readout={"text": "100x", "at": T(2)}, sfx=[{"name": "whoosh", "at": 0.2, "gain": 0.05}], hold="the frozen crowd circle is the hook",
     custom="Props", overlay=[{"kind": "clip", "src": "sets/platform/close.png", "crop": DOOR, "k": [[0, 610, 600, 200, -14, 1, 38]]}])
shot(4, type="insert", set="platform", angle="close", camera=cam("push", 1.2, 1.45, 680, 470), mood="cool",
     cast=[c("scarf", 470, 670, re_("scared", T(4, 0.4)))], custom="Props",
     overlay=[{"kind": "clip", "src": "sets/platform/close.png", "crop": DOOR, "k": [[0, 800, 560, 300, -10, 1, 40], [T(5), 800, 560, 300, -16, 1, 42]]},
              {"kind": "crack", "x": 790, "y": 650, "r": 160, "at": T(5, 0.2)}],
     sfx=[{"name": "thump", "at": T(5, 0.1), "gain": 0.08}])
shot(6, type="face", set="platform", angle="close", camera=cam("push", 2.0, 2.3, 640, 360), mood="cool", letterbox="scope",
     cast=[c("scarf", 640, 670, re_("shocked", T(6)), {"act": "hold", "at": T(6, 0.2)})], readout={"text": "100x", "at": T(6)})
shot(8, type="two", set="platform", angle="wide", camera=cam("drift", 1.15, 1.25, 640, 520), mood="cool",
     cast=[c("office", 380, 640, re_("scared", T(8))), c("scarf", 640, 640, re_("worried", T(8))), c("gent", 900, 640, re_("shocked", T(9)), {"act": "cower", "at": T(9, 0.3)})])
shot(10, type="freeze", set="platform", angle="wide", camera=cam("push", 1.2, 1.3, 640, 520), mood="cool", letterbox="scope", badge="THIS MORNING",
     cast=[c("scarf", 640, 640, re_("confused", T(10)))])

# ---- 2 Baseline, rule, title ------------------------------------------------------------------------------------
shot(11, type="wide", set="kitchen", angle="wide", camera=cam("push", 1.05, 1.25, 600, 480), mood="warm", atmosphere="dust",
     cast=[c("scarf", 640, 640, {"act": "hold", "at": T(12)}, re_("nervous", T(12))), c("gran", 470, 640, re_("smile", T(11, 0.5)))],
     readout={"text": "1x", "at": T(11)}, custom="Props",
     overlay=[{"kind": "img", "src": D + "13.png", "front": True, "k": [[T(11), 640, 520, 46, 0, 1], [T(12, 0.4), 640, 520, 46, -6, 1], [T(12, 0.8), 640, 520, 46, 6, 1], [T(12, 1.2), 640, 520, 46, -4, 1]]},
              {"kind": "shake", "at": T(12), "to": E(12), "amp": 2}])
shot(13, type="two", set="kitchen", angle="wide", camera=cam("push", 1.35, 1.6, 560, 470), mood="warm",
     cast=[c("gran", 500, 640, {"act": "reach", "at": T(13)}, re_("smile", T(15)), {"act": "handOff", "prop": "rice", "at": T(16)}, talk(17)),
           c("scarf", 700, 640, re_("surprised", T(15)), re_("happy", T(17)))],
     lines=[{"who": "gran", "at": T(17)}], sfx=[{"name": "blip", "at": W(15, "pop"), "gain": 0.07}], custom="Props",
     overlay=[{"kind": "img", "src": D + "13.png", "front": True, "k": [[T(13), 690, 520, 40, 0, 1], [T(13, 0.6), 545, 515, 40, 0, 1], [T(16), 545, 515, 40, 0, 0]]}])
shot(18, type="blueprint", labels=[lab("data", "x100", "a hundred times", W(18, "hundred"), E(18), title="every muscle fibre")],
     readout={"text": "100x", "at": W(18, "hundred")}, sfx=[{"name": "glide", "at": W(18, "hundred"), "gain": 0.06}])
shot(19, type="top", set="kitchen", angle="wide", camera=cam("pan", 1.2, 1.25, 560, 460), mood="void",
     cast=[c("scarf", 640, 640, re_("thinking", T(19)), re_("worried", T(24)))],
     labels=[lab("callout", "MUSCLE  x100", "muscle", W(19, "muscle"), E(25), x=640, y=480, lx=840, ly=260),
             lab("callout", "BONE  x1", "bones", T(21), E(25), x=640, y=560, lx=360, ly=300),
             lab("callout", "TENDON · SKIN · NERVE  x1", "tendons", T(22), E(25), x=620, y=600, lx=360, ly=380)])
shot(26, type="title", text="What if your muscles were 100x stronger?", letterbox="scope", sfx=[{"name": "whoosh", "at": T(26), "gain": 0.06}])

# ---- 3 Montage ---------------------------------------------------------------------------------------------------
shot(27, type="insert", set="kitchen", angle="wide", camera=cam("shake", 1.7, 1.9, 640, 470), mood="warm",
     cast=[c("scarf", 640, 640, re_("sleepy", T(27)), {"act": "point", "at": T(28)}, re_("shocked", W(28, "thumb")))], custom="Props",
     overlay=[{"kind": "img", "src": "props/phone.png", "front": True, "k": [[T(27), 700, 520, 60, -12, 1]]},
              {"kind": "crack", "x": 700, "y": 515, "r": 40, "at": W(28, "straight")}],
     sfx=[{"name": "tick", "at": T(27, 0.1), "gain": 0.05}, {"name": "thump", "at": W(28, "straight"), "gain": 0.08}])
shot(29, type="two", set="kitchen", angle="wide", camera=cam("push", 1.35, 1.55, 600, 430), mood="warm",
     cast=[c("gran", 470, 640, re_("surprised", T(31))), c("scarf", 660, 640, {"act": "hold", "at": T(29)}, re_("shocked", T(30)))],
     labels=[lab("data", "≈ 40 kg", "forty kilos", W(29, "forty"), title="an adult's grip"),
                              lab("data", "4,000 kg", "four tonnes", W(31, "four"), E(31), title="yours", accent="#ff7a59", x=860, y=140)])
shot(32, type="wide", set="kitchen", angle="wide", camera=cam("push", 1.05, 1.3, 640, 470), mood="warm",
     cast=[c("gran", 430, 640, re_("shocked", W(34, "pieces"))), c("scarf", 640, 640, {"act": "hold", "at": T(33)}, re_("shocked", T(33, 0.5))),
           c("student", 850, 640, re_("surprised", T(33, 0.6)))],
     sfx=[{"name": "thump", "at": W(34, "pieces"), "gain": 0.08}], custom="Props",
     overlay=[{"kind": "burst", "x": 640, "y": 540, "at": W(34, "pieces"), "n": 14, "color": "#e8dcc6"}])
shot(35, type="two", set="kitchen", angle="wide", camera=cam("push", 1.3, 1.5, 700, 470), mood="warm",
     cast=[c("gran", 560, 640, re_("shocked", T(35))), c("student", 800, 640, re_("shocked", T(36)), talk(37), {"act": "point", "at": T(37)})],
     lines=[{"who": "student", "at": T(37)}])
shot(38, type="face", set="kitchen", angle="wide", camera=cam("push", 1.85, 2.0, 640, 410), mood="warm",
     cast=[c("scarf", 640, 640, re_("nervous", T(38)), re_("scared", T(40)), re_("thinking", T(41)))],
     labels=[lab("data", "≈ 700 N", "seven hundred newtons", W(38, "seven"), title="a bite"),
             lab("data", "70,000 N", "a truck", W(40, "truck"), E(41), title="your bite", accent="#ff7a59", x=760, y=360)])
shot(42, type="two", set="street", angle="wide", camera=cam("drift", 1.15, 1.3, 700, 470), mood="warm", rim=True,
     cast=[c("scarf", 600, 620, re_("determined", T(42))), c("student", 860, 620, re_("happy", T(42)), {"act": "cheer", "at": T(44)})],
     crowd=[{"band": "back", "n": 8, "speed": 70, "seed": 21, "kinds": MIX}],
     labels=[lab("data", "≈ 70 kg", "seventy kilos", W(42, "seventy"), title="a beginner's deadlift"),
             lab("data", "7,000 kg", "seven tonnes", W(43, "seven"), E(44), title="yours", accent="#ff7a59", x=760, y=360),
             lab("pill", "≈ 6,000 kg", "bull elephant", W(44, "elephant"), E(44), unit="bull elephant", source="WWF")])
shot(45, type="wide", set="street", angle="wide", camera=cam("push", 1.05, 1.3, 640, 440), mood="warm", rim=True,
     cast=[c("scarf", 640, 620, {"act": "reach", "at": T(45)}, re_("smirk", T(46)), re_("surprised", T(47))), c("student", 880, 620, re_("awe", T(45, 0.5)))],
     custom="Props",
     overlay=[{"kind": "img", "src": D + "12.png", "front": True, "k": [[T(45), 420, 590, 230, 0, 1], [T(45, 0.9), 660, 330, 230, -4, 1], [T(46), 660, 320, 230, 2, 1]]},
              {"kind": "crack", "x": 640, "y": 625, "r": 150, "at": T(47)}, {"kind": "shake", "at": T(47), "amp": 7}],
     labels=[lab("dim", "7,000 kg", "seven tonnes", W(48, "seven"), E(48), x=600, y=640, x2=680, y2=640)],
     sfx=[{"name": "thump", "at": T(47), "gain": 0.09}])
shot(49, type="face", set="street", angle="wide", camera=cam("push", 1.8, 2.0, 640, 390), mood="warm",
     cast=[c("scarf", 640, 620, re_("smirk", T(49)), re_("worried", T(50, 0.6)))])
shot(51, type="ots", set="street", angle="wide", camera=cam("pan", 1.3, 1.4, 760, 470), mood="cool",
     cast=[c("student", 420, 620, focus=False), c("scarf", 820, 620, {"act": "reach", "dir": 1, "at": T(53)}, re_("determined", T(53)), re_("confused", T(54)), focus=True)],
     sfx=[{"name": "glide", "at": T(54), "gain": 0.06}], atmosphere="dust")
shot(55, type="blueprint",
     labels=[lab("data", "70 kg", "seventy kilos", W(55, "seventy"), title="you still weigh"),
             lab("callout", "grip = how hard you press down", "ground", T(56), E(56), x=640, y=520, lx=760, ly=300)])
shot(57, type="wide", set="street", angle="wide", camera=cam("crane", 1.05, 1.25, 640, 380), mood="warm", rim=True,
     cast=[c("scarf", 640, 620, re_("determined", T(57)), {"act": "walkOut", "dir": 1, "at": W(61, "becomes")}), c("student", 900, 620, {"act": "hold", "prop": "phone", "at": T(58)}, re_("awe", T(61)))],
     labels=[lab("dim", "40 cm", "forty centimetre", W(61, "forty"), x=600, y=620, x2=600, y2=580),
             lab("dim", "40 m", "forty metres", W(61, "metres"), E(62), x=470, y=620, x2=470, y2=60),
             lab("pill", "≈ 13 storeys", "thirteen storey", W(62, "thirteen"), E(62))],
     sfx=[{"name": "whoosh", "at": W(61, "becomes"), "gain": 0.07}])
shot(63, type="two", set="street", angle="wide", camera=cam("push", 1.3, 1.5, 760, 450), mood="warm",
     cast=[c("student", 760, 620, {"act": "hold", "prop": "phone", "at": T(63)}, re_("joy", T(64)), talk(64))], lines=[{"who": "student", "at": T(64)}])
shot(65, type="insert", set="street", angle="wide", camera=cam("shake", 1.2, 1.4, 640, 460), mood="warm",
     cast=[c("scarf", 640, 620, re_("shocked", T(65, 0.3)))], custom="Props",
     overlay=[{"kind": "crack", "x": 640, "y": 625, "r": 170, "at": T(65, 0.2)}, {"kind": "shake", "at": T(65, 0.2), "amp": 10}],
     labels=[lab("data", "≈ 100 km/h", "a hundred kilometres an hour", W(65, "hundred"), E(65), title="landing speed")],
     sfx=[{"name": "thump", "at": T(65, 0.2), "gain": 0.1}])
shot(66, type="two", set="street", angle="wide", camera=cam("drift", 1.25, 1.4, 660, 430), mood="warm", rim=True,
     cast=[c("scarf", 600, 620, {"act": "point", "dir": 1, "at": T(68)}, re_("determined", T(66)), re_("surprised", T(69))), c("student", 860, 620, re_("awe", T(69)))],
     sfx=[{"name": "whoosh", "at": W(68, "leaves"), "gain": 0.07}],
     labels=[lab("data", "x100 energy = x10 speed", "ten times the speed", W(67, "ten")),
                              lab("data", "80 → 800 km/h", "eight hundred", W(68, "eight"), E(69), title="a passenger jet", accent="#ff7a59", x=860, y=140),
                              lab("pill", "170 km/h", "one hundred and seventy", W(71, "one"), E(71), unit="fastest pitch ever", source="Guinness World Records")])
shot(72, type="insert", set="street", angle="wide", camera=cam("push", 1.6, 1.9, 760, 450), mood="warm",
     cast=[c("student", 760, 620, {"act": "hold", "prop": "phone", "at": T(72)}, re_("joy", T(72)))],
     labels=[lab("pill", "100,000,000", "a hundred million", W(72, "hundred"), E(72), unit="views")], sfx=[{"name": "blip", "at": W(72, "hundred"), "gain": 0.06}])
shot(73, type="wide", set="gym", angle="wide", camera=cam("push", 1.05, 1.3, 640, 460), mood="warm", rim=True,
     cast=[c("scarf", 470, 620, re_("nervous", T(74))), c("bodybuilder", 800, 620, {"act": "walkIn", "dir": -1, "at": T(73)}, re_("joy", T(74)), {"act": "wave", "at": T(74)}, talk(74), talk(75))],
     lines=[{"who": "bodybuilder", "at": T(74)}, {"who": "bodybuilder", "at": T(75)}])
shot(76, type="two", set="gym", angle="wide", camera=cam("push", 1.3, 1.55, 640, 450), mood="warm",
     cast=[c("scarf", 520, 620, {"act": "hold", "at": T(76)}, re_("worried", T(76))), c("bodybuilder", 760, 620, {"act": "armsCrossed", "at": T(77)}, re_("smirk", T(77)), talk(77), talk(78), {"act": "point", "at": T(78)})],
     lines=[{"who": "bodybuilder", "at": T(77)}, {"who": "bodybuilder", "at": T(78)}])
shot(79, type="ots", set="gym", angle="wide", camera=cam("push", 1.35, 1.6, 640, 470), mood="warm",
     cast=[c("scarf", 520, 620, re_("nervous", T(79)), re_("shocked", W(80, "snaps")), re_("sad", T(82)), focus=True),
           c("bodybuilder", 760, 620, re_("determined", T(79)), re_("scared", W(80, "scared")), {"act": "cower", "at": T(81)}, talk(81), focus=False)],
     lines=[{"who": "bodybuilder", "at": T(81)}], custom="Props",
     overlay=[{"kind": "img", "src": D + "7.png", "k": [[T(79), 610, 580, 100, 0, 1], [W(80, "snaps"), 610, 580, 100, 0, 1], [W(80, "snaps") + 0.3, 560, 600, 100, -24, 1]]},
              {"kind": "img", "src": D + "8.png", "k": [[T(79), 700, 580, 100, 0, 1], [W(80, "snaps"), 700, 580, 100, 0, 1], [W(80, "snaps") + 0.3, 760, 600, 100, 26, 1]]},
              {"kind": "shake", "at": W(80, "snaps"), "amp": 9}],
     sfx=[{"name": "thump", "at": W(80, "snaps"), "gain": 0.1}])
shot(83, type="two", set="gym", angle="wide", camera=cam("push", 1.3, 1.5, 640, 430), mood="warm",
     cast=[c("scarf", 520, 620, re_("nervous", T(83))), c("bodybuilder", 780, 620, re_("scared", T(83)), {"act": "cower", "at": T(84)})],
     labels=[lab("data", "510 kg", "five hundred and ten kilos", W(83, "five"), title="heaviest deadlift ever", source="Guinness World Records"),
                              lab("data", "x14", "fourteen", W(84, "fourteen"), E(84), title="you", accent="#ff7a59", x=860, y=140)])
shot(85, type="face", set="gym", angle="wide", camera=cam("roll", 1.8, 2.0, 520, 390), mood="cool",
     cast=[c("scarf", 520, 620, re_("happy", T(86)), re_("sad", T(87)))])

# ---- 4 Hidden cost -------------------------------------------------------------------------------------------------
shot(88, type="wide", set="clinic", angle="wide", camera=cam("push", 1.05, 1.3, 600, 440), mood="cool",
     cast=[c("scarf", 470, 640, {"act": "walkIn", "dir": 1, "at": T(88)}, re_("worried", T(89))), c("doctor", 760, 640, re_("neutral", T(90)), {"act": "reach", "at": T(91)})])
shot(92, type="insert", set="clinic", angle="wide", camera=cam("push", 1.8, 2.0, 690, 230), mood="cool",
     cast=[c("doctor", 760, 640)], custom="Props",
     overlay=[{"kind": "crack", "x": 650, "y": 225, "r": 120, "at": W(92, "cracks")}, {"kind": "crack", "x": 730, "y": 235, "r": 90, "at": W(92, "all")}],
     sfx=[{"name": "tick", "at": W(92, "cracks"), "gain": 0.05}])
shot(94, type="two", set="clinic", angle="wide", camera=cam("drift", 1.3, 1.45, 620, 450), mood="cool",
     cast=[c("scarf", 500, 640, re_("worried", T(94)), re_("scared", T(97))),
           c("doctor", 740, 640, {"act": "explain", "at": T(94)}, talk(94), talk(95), talk(96), talk(97), re_("thinking", T(95)), {"act": "point", "at": T(97)})],
     lines=[{"who": "doctor", "at": T(n)} for n in (94, 95, 96, 97)])
shot(98, type="blueprint",
     labels=[lab("data", "up to 12x", "twelve times", W(98, "twelve"), title="body weight on your heel tendon, running", source="Komi 1990"),
             lab("data", "x100", "a hundred times", W(99, "hundred"), E(99), title="the muscle pulling on it", accent="#ff7a59", x=700, y=380),
             lab("callout", "avulsion: bone pulled off by its own muscle", "bone", W(100, "bone"), E(100), x=640, y=420, lx=760, ly=560)])
shot(101, type="top", set="clinic", angle="wide", camera=cam("pan", 1.2, 1.3, 560, 450), mood="void",
     cast=[c("doctor", 700, 640, {"act": "explain", "at": T(101)}), c("scarf", 480, 640, re_("worried", T(103)))],
     labels=[lab("callout", "tendon sensors: ease off", "sensors", T(102), E(103), x=520, y=560, lx=760, ly=300),
             lab("callout", "x100 too weak", "hundred", W(103, "hundred"), E(103), x=520, y=500, lx=300, ly=260)])
shot(104, type="face", set="clinic", angle="wide", camera=cam("shake", 1.8, 2.0, 500, 410), mood="cool",
     cast=[c("scarf", 500, 640, re_("nervous", T(104)), {"act": "hold", "at": T(105)}, re_("confused", T(106)))],
     labels=[lab("pill", "noise grows with force", "trembles", W(104, "trembles"), E(105), source="Harris & Wolpert 1998")])

# ---- 5 The heart ----------------------------------------------------------------------------------------------------
shot(107, type="wide", set="station", angle="wide", camera=cam("push", 1.05, 1.3, 600, 470), mood="warm", rim=True,
     cast=[c("gran", 520, 600, {"act": "walk", "dir": 1, "prop": "cane", "at": T(108)}), c("scarf", 640, 600, {"act": "walk", "dir": 1, "at": T(108)}, re_("smile", T(108)))],
     crowd=[{"band": "back", "n": 14, "speed": 90, "seed": 31, "kinds": MIX}], sfx=[{"name": "tick", "at": W(109, "twice"), "gain": 0.05}, {"name": "tick", "at": W(109, "twice") + 0.3, "gain": 0.05}])
shot(110, type="two", set="station", angle="close", camera=cam("push", 1.4, 1.7, 580, 420), mood="warm",
     cast=[c("gran", 500, 652, {"act": "handOff", "prop": "rice", "at": T(110)}, re_("smile", T(111)), talk(111)), c("scarf", 700, 652, re_("smile", T(110)), re_("shocked", W(112, "bursts")))],
     lines=[{"who": "gran", "at": T(111)}], custom="Props",
     overlay=[{"kind": "img", "src": "props/rice.png", "front": True, "k": [[T(110), 600, 500, 40, 0, 0], [T(110, 0.5), 655, 500, 44, 0, 1], [W(112, "bursts"), 655, 500, 44, 0, 1], [W(112, "bursts") + 0.12, 655, 500, 60, 0, 0]]},
              {"kind": "burst", "x": 655, "y": 500, "at": W(112, "bursts"), "n": 30}],
     sfx=[{"name": "blip", "at": W(112, "bursts"), "gain": 0.07}])
shot(113, type="ots", set="station", angle="close", camera=cam("push", 1.45, 1.65, 560, 420), mood="cool",
     cast=[c("scarf", 720, 652, {"act": "hold", "at": T(114)}, re_("sad", T(114)), focus=False), c("gran", 500, 652, {"act": "reach", "at": T(113)}, re_("worried", T(116)), talk(116), focus=True)],
     lines=[{"who": "gran", "at": T(116)}], custom="Props",
     overlay=[{"kind": "crack", "x": 860, "y": 430, "r": 60, "at": T(115)}], sfx=[{"name": "tick", "at": T(115), "gain": 0.04}])
shot(117, type="top", set="kitchen", angle="wide", camera=cam("drift", 1.25, 1.4, 640, 470), mood="cool",
     cast=[c("scarf", 640, 640, {"act": "hold", "at": T(117)}, re_("thinking", T(117)), re_("sad", T(121)))], custom="Props",
     overlay=[{"kind": "img", "src": "props/rice.png", "front": True, "k": [[T(119), 645, 515, 40, 0, 1], [T(119, 0.6), 645, 515, 40, 0, 1], [T(119, 0.7), 645, 515, 55, 0, 0]]},
              {"kind": "burst", "x": 645, "y": 515, "at": T(118, 0.5), "n": 18, "color": "#ffe9b0"},
              {"kind": "burst", "x": 645, "y": 515, "at": T(119, 0.65), "n": 24}],
     readout={"text": "41 burst · 0 held", "at": T(121)})

# ---- 6 Crisis --------------------------------------------------------------------------------------------------------
shot(123, type="wide", set="platform", angle="wide", camera=cam("push", 1.05, 1.25, 600, 500), mood="cool",
     cast=[c("gran", 500, 640, {"act": "walk", "dir": 1, "prop": "cane", "at": T(124)}, re_("worried", T(126)), talk(126)), c("scarf", 700, 640, {"act": "walk", "dir": 1, "at": T(124)}, re_("sad", T(125)))],
     crowd=[{"band": "back", "n": 12, "speed": 100, "seed": 41, "kinds": MIX}], lines=[{"who": "gran", "at": T(126)}])
shot(127, type="insert", set="platform", angle="close", camera=cam("push", 1.6, 2.0, 700, 520), mood="cool", letterbox="scope",
     cast=[c("gran", 860, 670, re_("scared", T(129)), {"act": "reach", "dir": -1, "at": T(129)})], custom="Props",
     overlay=[{"kind": "img", "src": "props/cane.png", "front": True, "k": [[T(127), 790, 560, 26, 20, 1], [T(129), 790, 560, 26, 20, 1], [T(130), 640, 560, 26, 40, 1]]},
              {"kind": "shake", "at": T(129), "to": E(130), "amp": 4}],
     sfx=[{"name": "thump", "at": T(127, 0.1), "gain": 0.07}, {"name": "glide", "at": T(129), "gain": 0.07}])
shot(131, type="top", set="platform", angle="high", camera=cam("track", 1.2, 1.4, 500, 470), mood="cool", letterbox="scope",
     cast=[c("gran", 520, 560, {"act": "run", "dir": -1, "at": T(131)}, re_("scared", T(131))), c("scarf", 700, 560, {"act": "run", "dir": -1, "at": T(131, 0.4)}, re_("determined", T(133)))],
     sfx=[{"name": "whoosh", "at": T(131), "gain": 0.06}])
shot(134, type="face", set="platform", angle="close", camera=cam("push", 2.0, 2.3, 600, 360), mood="cool", letterbox="scope",
     cast=[c("scarf", 600, 670, re_("determined", T(134)), re_("scared", T(135)), re_("worried", T(138)))])
shot(139, type="freeze", set="platform", angle="close", camera=cam("push", 1.6, 1.7, 720, 420), mood="cool", letterbox="scope", badge="41 BURST · 0 HELD",
     cast=[c("scarf", 600, 670, re_("worried", T(139))), c("gran", 860, 670, re_("scared", T(139)))])
shot(142, type="two", set="platform", angle="close", camera=cam("push", 1.5, 1.8, 720, 420), mood="cool", letterbox="scope",
     cast=[c("scarf", 600, 670, re_("determined", T(142))), c("gran", 860, 670, re_("scared", T(142)))])

# ---- 7 Resolution ----------------------------------------------------------------------------------------------------
shot(143, type="insert", set="platform", angle="close", camera=cam("shake", 1.2, 1.4, 700, 450), mood="warm", letterbox="scope", rim=True,
     cast=[c("scarf", 560, 670, {"act": "reach", "dir": 1, "at": T(144)}, re_("determined", T(143)), re_("scared", T(147))), c("gran", 900, 670, re_("scared", T(143)))],
     readout={"text": "100x", "at": T(145)}, custom="Props",
     overlay=[{"kind": "hole", "x": 710, "y": 420, "r": 250, "n": 270, "at": W(146, "peels")},
              {"kind": "clip", "src": "sets/platform/close.png", "crop": DOOR, "k": [[T(143), 710, 420, 260, 0, 1, 0], [W(146, "peels"), 710, 420, 260, 0, 1, 0], [W(146, "peels") + 0.5, 560, 330, 260, -38, 1, 25]]},
              {"kind": "shake", "at": W(146, "peels"), "to": E(146), "amp": 12}],
     sfx=[{"name": "thump", "at": W(146, "peels"), "gain": 0.12}])
shot(148, type="face", set="platform", angle="close", camera=cam("push", 2.0, 2.3, 760, 390), mood="warm", letterbox="scope",
     cast=[c("gran", 760, 670, re_("scared", T(148)), re_("surprised", T(150)), re_("smile", W(150, "nothing")))])
shot(151, type="wide", set="platform", angle="high", camera=cam("pull", 1.35, 1.05, 560, 470), mood="warm",
     cast=[c("scarf", 560, 560, re_("shocked", T(151)), re_("sad", T(154)))],
     crowd=[{"band": "back", "n": 18, "speed": 0, "seed": 3, "kinds": MIX}, {"band": "front", "n": 10, "speed": 0, "seed": 9, "kinds": MIX}],
     readout={"text": "100x", "at": T(151)}, custom="Props",
     overlay=[{"kind": "clip", "src": "sets/platform/close.png", "crop": DOOR, "k": [[0, 610, 600, 200, -14, 1, 38]]}])
shot(155, type="two", set="platform", angle="wide", camera=cam("push", 1.3, 1.55, 600, 520), mood="warm", rim=True, atmosphere="dust",
     cast=[c("gran", 460, 640, {"act": "walk", "dir": 1, "at": T(155), "to": T(155, 1.4)}, {"act": "reach", "at": T(155, 1.6)}, re_("smile", T(156)), talk(156), talk(157)),
           c("scarf", 660, 640, re_("cry", T(156)), re_("smile", T(157)))],
     lines=[{"who": "gran", "at": T(156)}, {"who": "gran", "at": T(157)}])
shot(158, type="face", set="platform", angle="wide", camera=cam("push", 1.8, 2.0, 640, 410), mood="warm",
     cast=[c("scarf", 640, 640, re_("sad", T(158)), re_("smile", T(160)))])

# ---- 8 Is any of this real? -------------------------------------------------------------------------------------------
shot(162, type="blueprint",
     labels=[lab("data", "2004", "two thousand four", W(165, "two"), title="a boy in Berlin, no myostatin", source="Schuelke et al., NEJM 2004"),
             lab("data", "4½ yrs · 2 x 3 kg", "four and a half", W(167, "four"), E(167), title="held at arm's length", accent="#ff7a59", x=640, y=380)])
shot(168, type="two", set="station", angle="wide", camera=cam("drift", 1.2, 1.35, 600, 480), mood="warm",
     cast=[c("scarf", 600, 600, re_("thinking", T(168)), re_("awe", T(171))), c("gran", 470, 600, re_("smile", T(170)))],
     crowd=[{"band": "back", "n": 10, "speed": 80, "seed": 51, "kinds": MIX}],
     labels=[lab("callout", "tendon sensors: on right now", "sensors", T(168), E(170), x=600, y=520, lx=820, ly=300)])

# ---- 9 Sting -----------------------------------------------------------------------------------------------------------
shot(173, type="wide", set="station", angle="wide", camera=cam("push", 1.05, 1.3, 600, 470), mood="warm", rim=True,
     cast=[c("gran", 520, 600, {"act": "handOff", "prop": "rice", "at": T(176)}, re_("smile", T(176))), c("scarf", 660, 600, re_("smile", W(176, "holds")))],
     crowd=[{"band": "back", "n": 12, "speed": 90, "seed": 61, "kinds": MIX}])
shot(177, type="insert", set="station", angle="close", camera=cam("push", 1.6, 1.9, 520, 520), mood="warm",
     cast=[c("gran", 520, 652, re_("surprised", W(178, "crumples")), re_("confused", T(179)))], custom="Props",
     overlay=[{"kind": "img", "src": "props/cane.png", "front": True, "k": [[T(177), 590, 560, 26, 4, 1], [W(178, "crumples"), 590, 560, 26, 4, 1], [W(178, "crumples") + 0.25, 590, 575, 30, 24, 1]]}],
     sfx=[{"name": "tick", "at": T(177, 0.1), "gain": 0.05}, {"name": "thump", "at": W(178, "crumples"), "gain": 0.08}])
shot(179, type="two", set="station", angle="close", camera=cam("push", 1.4, 1.6, 600, 420), mood="warm",
     cast=[c("gran", 500, 652, {"act": "look", "dir": 1, "at": T(180)}, re_("surprised", T(179))), c("scarf", 720, 652, re_("shocked", T(180)), re_("nervous", T(181)))],
     readout={"text": "100x?", "at": T(180, 0.4), "x": 500, "y": 200})

# ---- 10 CTA ------------------------------------------------------------------------------------------------------------
shot(182, type="end", text="What would you lift first?")


def build():
    shots = []
    for i, (n, f) in enumerate(S):
        frm = 0.0 if i == 0 else T(n)
        to = T(S[i + 1][0]) if i + 1 < len(S) else round(CUES["duration"], 2)
        d = {"id": f"s{i + 1:02d}", "from": frm, "to": to, **f}
        shots.append(d)
    beats = [{"at": T(n), "name": nm} for n, nm in [(1, "cold open"), (11, "baseline"), (18, "rule"), (26, "title question"), (27, "montage"),
                                                       (88, "hidden cost"), (107, "the heart"), (123, "crisis"), (142, "choice"), (143, "resolution"),
                                                       (162, "is any of this real"), (173, "sting"), (182, "cta")]]
    sheet = {"film": V.name, "fps": 30, "size": [1280, 720], "audio": "audio/mix.wav", "beats": beats, "shots": shots}
    out = V / "shots.yaml"
    out.write_text("# Generated by shots_build.py from cast-pass.yaml and audio/cues_b.json; edit the builder, then re-run.\n"
                   + yaml.safe_dump(sheet, sort_keys=False, allow_unicode=True, width=160), encoding="utf-8")
    print(f"{len(shots)} shots, {shots[-1]['to']:.1f} s -> {out}")


if __name__ == "__main__":
    build()
