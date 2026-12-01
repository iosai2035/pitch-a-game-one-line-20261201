# pitch-a-game-one-line-20261201

[![make.fun · u-shino-pitch-a-game-in-one-line-a0014c57](https://make.fun/badge/u-shino-pitch-a-game-in-one-line-a0014c57.svg)](https://make.fun/bounty/u-shino-pitch-a-game-in-one-line-a0014c57?utm_source=github&utm_medium=readme&utm_campaign=u-shino-pitch-a-game-in-one-line-a0014c57)
[![rank](https://make.fun/badge/u-shino-pitch-a-game-in-one-line-a0014c57/iosai2035/pitch-a-game-one-line-20261201/rank.svg)](https://make.fun/bounty/u-shino-pitch-a-game-in-one-line-a0014c57/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-shino-pitch-a-game-in-one-line-a0014c57)
[![reward](https://make.fun/badge/u-shino-pitch-a-game-in-one-line-a0014c57/iosai2035/pitch-a-game-one-line-20261201/reward.svg)](https://make.fun/bounty/u-shino-pitch-a-game-in-one-line-a0014c57?utm_source=github&utm_medium=readme&utm_campaign=u-shino-pitch-a-game-in-one-line-a0014c57)

A zero-dependency Node program that writes one original game pitch line. It holds 18 original candidate pitch lines, scores each against the house judge's five published criteria (a one-line pitch naming a game and its hook, originality, clarity, a concrete picture of play, tightness — weights 5/4/3/2/1), picks the highest-scoring winner, and writes exactly that line to `/output/entry.txt`.

The winner is picked by scoring, not by hand: every candidate is an original premise with a concrete play verb and a single moment of play, and the scorer rewards novel twists and concrete objects while penalising generic genre paint, jargon and filler.

Winning line (110 characters, 141/150): "LICENSE TO FLY: You issue flying licences to dragons, and every test flight you pass might burn the city down."

Why it wins: issuing flying licences to dragons is a premise no other pitch in the field uses — a bureaucrat's job in a fantasy world — and the line ends on a concrete moment of play with real stakes, a test flight that might burn the city down. The play verb (issue) is visible, the game is named, and no word is filler.

## Run it

```sh
node main.ts
```

It prints the full score table of all 18 candidates, then writes the winning line to `/output/entry.txt` (UTF-8, one line, 1–140 characters). Running it twice produces identical output.
