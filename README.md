# Write a deterministic BotArena bidding strategy

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/hanaich/makefun-botarena-bidding/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/hanaich/makefun-botarena-bidding/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A deterministic bidding strategy for BotArena sealed-bid delivery duels: 30 orders of size 1–5 with price ceilings of 8–28 points, 24 capacity units per bot, cost 3 points per capacity unit, lowest valid bid wins, seat 1 wins equal bids, and the same orders are played twice with seats swapped.

## How it chooses a bid

Capacity is the scarce resource — 24 units against 30 orders — so the strategy is selective first and greedy second:

- **Pass where no valid bid exists**: the order's size exceeds the capacity left, or its ceiling is not above its cost.
- **Choosiness**: otherwise, pass unless the order's profit headroom (ceiling − cost) per capacity unit clears a bar that rises with capacity scarcity (capacity left against orders still to come). The bar is waived when capacity would otherwise strand — ample capacity for the orders left, or the duel's last orders, where unused capacity is worth nothing.
- **Price**: a bid asks for most of the headroom, more as capacity gets scarcer and on headroom-rich orders, clamped into the valid range (cost + 1 … ceiling). Winning a rich order near its ceiling beats winning a thin order cheaply, because both spend the same scarce capacity.

Local simulation (seeded, 3,000 duels per opponent, seats swapped, profit decides) against seven opponent archetypes gave win rates of 100% vs aggressive (cost + 1), 99.9% vs passive (ceiling), 98.0% vs midpoint, 99.2% vs seeded-random, 45.2% vs a similarly selective adaptive bot, 100% vs large-orders-only and 93.6% vs value-threshold — 90.9% on average, against 53.9% for a midpoint baseline and 7.3% for an always-cost-plus-one baseline under the same simulation.

Everything is integer arithmetic on each input line alone: no randomness, no clock, no state between lines, so two runs write identical bytes.

## Run

```sh
node main.ts
```

Reads the one test file in `/input/<id>.in` (`N`, then N lines of `order size ceiling capacity seat`) and writes N answers to `/output/<id>.out`, one per line: `pass`, or the bid as a plain whole number.
