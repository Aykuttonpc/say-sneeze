"""Music and effects of the game; everything is synthesized here, no outside recordings.
Usage: python3 scripts/sounds.py [music|effects]"""
import os
import sys

import numpy as np

import studio as S
from studio import SR, Song, clock, edges, effect, glide, hiss, layer, polish, voice

RATE = 24000
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sounds")
LADDER = [72, 76, 79, 84, 88, 91]


def notes(inst, *list_):
    return [(at, inst(n, long), g) for at, n, long, g in list_]


def slide(points, length, shape=(1,), decay=0.):
    return edges(voice(glide(points, length), shape) * np.exp(-decay * clock(length)), .008, .05)


def shake(x, rate, depth=.4):
    return x * (1 + depth * np.sin(S.TAU * rate * np.arange(len(x)) / SR))


def say(points, length, low, high, rough=0.):
    """A cartoon voice: a buzzing throat through one wide mouth."""
    x = S.filt(slide(points, length, (1, .9, .8, .6, .5, .4, .3, .2)), low, high)
    return shake(x, rough, .5) if rough else x


def yearbook():
    """A cheeky swing for a school picture day: walking bass, clarinet jokes, finger snaps on two and four."""
    s = Song(138, 64, swing=.62)
    chords = [(48, 4, 9), (45, 3, 10), (50, 3, 10), (43, 4, 10)] * 2 + [(53, 4, 9), (54, 3, 9), (48, 4, 7), (45, 4, 10), (50, 4, 10), (43, 4, 10), (48, 4, 9), (43, 4, 10)]
    riff = [[(0, 79), (.5, 76), (1, 79), (2.5, 84)], [(.5, 81), (1, 79), (1.5, 76), (2.5, 73)], [(0, 74), (.5, 77), (1, 81), (2, 80), (2.5, 81)], [(0, 83), (1, 79), (1.5, 77), (2, 74)]]
    answer = [[(0, 72), (.5, 72), (1, 84)], [(.5, 73), (1, 76), (1.5, 79), (2, 82)], [(0, 81), (1, 77), (2, 74)], [(0, 71), (.5, 74), (1, 77), (1.5, 80), (2, 83)]]
    bridge = [[(0, 81), (1.5, 84), (2, 81), (3, 77)], [(0, 81), (1.5, 84), (2, 81), (3, 78)], [(0, 79), (1, 76), (2, 72), (3, 76)], [(0, 73), (1, 76), (2, 81)],
              [(0, 78), (1, 81), (2, 84), (3, 81)], [(0, 83), (.5, 81), (1, 79), (2, 77), (3, 74)], [(0, 72), (.5, 76), (1, 79), (2, 84)], [(1, 83), (1.5, 82), (2, 81), (2.5, 80)]]
    for bar, (root, third, top) in enumerate(chords):
        at, walk = bar * 4, (0, third, 7, chords[(bar + 1) % 16][0] - root + (1 if bar % 2 else -1))
        for beat, up in enumerate(walk):
            s.add("bass", S.finger(root + up - 12, .4), at + beat, 1 if beat % 2 == 0 else .85)
            s.add("tops", S.ride(.35) if beat % 2 == 0 else S.hat(), at + beat, .5, .35)
            s.add("tops", S.hat(), at + beat + .5, .28, .35)
            if beat % 2:
                s.add("drums", S.snap(), at + beat, 1, -.25)
                s.add("drums", S.brush(), at + beat, .6, .1)
            elif beat == 0 or bar % 4 == 3:
                s.add("drums", S.kick(.2, 52, 90), at + beat, .75)
        for beat in ((.5, 2.5) if bar % 2 == 0 else (1.5, 3.5)):
            s.chord("chords", S.keys, [root + 12 + third, root + 12 + top, root + 19], at + beat, .3, 1, -.2, .008, .3)
        tune = (riff if bar < 4 else answer)[bar % 4] if bar < 8 else bridge[bar - 8]
        for i, (beat, n) in enumerate(tune):
            long = ((tune[i + 1][0] if i + 1 < len(tune) else 3.6) - beat) * s.b * .85
            s.add("lead", S.reed(n - 12, min(long, .5)), at + beat, 1, -.1)
            s.add("double", S.vibes(n, .6), at + beat, .7, .35)
        if bar % 4 == 3 and bar < 12:
            for i, n in enumerate((60, 64, 67)):
                s.add("brass", S.plunger(n, .16), at + 3 + i * .02, .8, .3)
    return s.mix({"drums": (-24, .1, 48, 8000), "tops": (-31, .1, 900, 9000), "bass": (-19, .04, 48, 2400), "chords": (-25, .14, 200, 4500),
                  "lead": (-19.5, .2, 220, 5500), "double": (-26, .24, 250, 6000), "brass": (-25, .2, 200, 4200)}, -16, delay={"double": (.66, .12)})


def crowd(length, points, seed, n=7):
    r = np.random.default_rng(seed)
    return layer(*[(r.uniform(0, .06), say([(t, f * r.uniform(.8, 1.5)) for t, f in points], length, 300, 3200), .4) for _ in range(n)])


def sounds():
    snap = layer((0, hiss(.05, 1500, 7000, 80), 1), (0, S.block(70, .05), .8), (.06, hiss(.07, 900, 5000, 50), .8), (.06, S.kick(.08, 90, 160), .5))
    wind = shake(hiss(.34, 900, 3600, 2), 38, .7)
    out = {f"note{i + 1}": polish(layer((0, S.vibes(n, .5), 1), (0, S.marimba(n, .3), .7)), .5, .1) for i, n in enumerate(LADDER)}
    return out | {
        "tap": polish(layer((0, S.block(78, .06), 1), (.03, S.snap(.06), .4)), .35),
        "shutter": polish(layer((0, snap, 1), (.12, wind * .25, 1)), .55),
        "sneeze": polish(layer((0, say([(0, 260), (.12, 420)], .13, 400, 2400), .5), (.13, hiss(.34, 700, 6500, 9), 1), (.13, say([(0, 620), (.25, 240)], .28, 400, 2600), .7)), .7, .06),
        "blink": polish(layer(*notes(S.block, (0, 88, .06, 1), (.09, 84, .06, .9)), (.02, slide([(0, 900), (.12, 1500)], .14, (1, .2), 9), .5)), .45),
        "yawn": polish(say([(0, 330), (.2, 470), (.6, 210)], .62, 250, 1700), .5, .08),
        "scream": polish(say([(0, 700), (.08, 1050), (.45, 860)], .46, 600, 3800, 31), .5, .1),
        "derp": polish(layer((0, slide([(0, 300), (.1, 180), (.2, 330), (.36, 120)], .38, (1, .6, .3)), 1), (0, S.tuba(43, .3), .5)), .55),
        "burp": polish(shake(say([(0, 105), (.12, 130), (.4, 78)], .42, 90, 1100), 27, .9), .75),
        "all": polish(layer((0, crowd(.7, [(0, 520), (.2, 700), (.7, 420)], 3), .7), *notes(S.horn, *[(i * .07, n, .5, .5) for i, n in enumerate((60, 64, 67, 72))]), *notes(S.glock, *[(i * .07, n, .7, .4) for i, n in enumerate((84, 88, 91, 96))]), (.28, S.crash(1.), .3), (.28, S.kick(), .7)), .8, .16),
        "nice": polish(layer(*notes(S.plunger, (0, 67, .2, 1), (.2, 66, .2, 1), (.4, 65, .45, 1))), .5, .1),
        "fired": polish(layer(*notes(S.bone, (0, 58, .25, 1), (.26, 57, .25, 1), (.52, 56, .25, 1), (.78, 55, .8, 1)), (.78, S.kick(.3), .8), (.78, S.crash(.8), .25)), .7, .14),
        "join": polish(layer((0, slide([(0, 260), (.18, 760)], .2, (1, .3), 3), 1), (.16, S.block(80, .06), .7)), .45),
        "frame": polish(layer((0, S.block(60, .08), 1), (.12, S.block(62, .08), 1), *notes(S.vibes, (.24, 76, .7, .7), (.31, 79, .7, .7), (.38, 84, .9, .9))), .6, .16),
        "fresh": polish(layer(*notes(S.glock, *[(i * .06, n, .6, .8) for i, n in enumerate((84, 91, 96))])), .42, .16),
        "coins": polish(layer(*notes(S.glock, *[(i * .05, n, .3, 1) for i, n in enumerate((91, 95, 98, 95, 100, 103))])), .34, .12, 7000),
        "buy": polish(layer(*notes(S.keys, (0, 72, .2, .8), (.09, 76, .2, .8), (.18, 79, .2, .8), (.27, 84, .6, 1)), (.27, S.crash(.7), .25), (.27, S.clap(), .4)), .55, .14),
        "start": polish(layer(*notes(S.block, (0, 72, .07, 1), (.16, 72, .07, 1), (.32, 84, .1, 1)), (.32, S.snap(), .6)), .5),
    }


def main(what):
    os.makedirs(OUT, exist_ok=True)
    if what != "effects":
        # AAC adds silence at the seams, so the loop stays as WAV and only effects are packed.
        S.write(os.path.join(OUT, "music.wav"), yearbook(), RATE)
    if what != "music":
        for name, x in sounds().items():
            effect(OUT, name, x)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "all")
