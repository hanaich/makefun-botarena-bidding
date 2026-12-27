// Deterministic BotArena bidding strategy — short note
// ---------------------------------------------------
// Each moment is answered from its own line alone: order, size, ceiling,
// capacity left and seat. A bid is only ever made when a valid bid exists
// (size fits the capacity left and the ceiling is above the cost of
// 3 points per capacity unit); otherwise the answer is `pass`.
//
// Capacity is the scarce resource (24 units against 30 orders), so the
// strategy is selective first and greedy second, as local simulation
// against aggressive, passive, midpoint, seeded-random, adaptive,
// large-only and value opponents showed: bots that bid low on every
// order exhaust their capacity on thin orders, and the profit is in
// still having capacity for headroom-rich orders late in the duel.
//   1. Choosiness: an order is passed on unless its profit headroom
//      (ceiling minus cost) per capacity unit clears a bar that rises
//      with capacity scarcity — capacity left against orders still to
//      come. The bar is waived when capacity would otherwise strand:
//      ample capacity for the orders left, or the duel's last orders,
//      where unused capacity is worth nothing.
//   2. Price: a bid asks for most of the headroom, more as capacity
//      gets scarcer and on headroom-rich orders. Winning a rich order
//      near its ceiling beats winning a thin order cheaply, because
//      both spend the same scarce capacity.
// The result is clamped into the valid range [cost + 1, ceiling].
// Everything is integer arithmetic on the input line: no randomness,
// no clock, no state between lines, so two runs write identical bytes.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const COST_PER_UNIT = 3;
const ORDERS_PER_DUEL = 30;

// Tuned by local simulation against aggressive, passive, midpoint,
// seeded-random, adaptive, large-only and value opponent archetypes
// (see README). All shares are per-mille of the profit headroom.
const BASE_SHARE = 850; // share of headroom asked when capacity is ample
const SCARCITY_SHARE = 250; // extra share as capacity gets scarce
const EFFICIENCY_SHARE = 200; // extra share for headroom-rich orders
const BASE_MIN_EFFICIENCY = 400; // min headroom/unit (x1000) to bid
const SCARCITY_MIN_EFFICIENCY = 5000; // added at full scarcity

function clamp(value: number, low: number, high: number): number {
  return value < low ? low : value > high ? high : value;
}

// The strategy's move at one moment: a valid bid, or null for pass.
function move(order: number, size: number, ceiling: number, capacity: number, seat: number): number | null {
  const cost = COST_PER_UNIT * size;
  const headroom = ceiling - cost; // profit of a bid at the ceiling
  if (size > capacity || headroom < 1) return null; // no valid bid exists

  const ordersLeft = Math.max(1, ORDERS_PER_DUEL + 1 - order); // incl. this one
  // Scarcity of capacity against the orders left, 0 (ample) to 1000 (none
  // to spare): capacity covers 2.2 units per remaining order at scarcity 0.
  const scarcity = clamp(1000 - Math.floor((capacity * 10000) / (22 * ordersLeft)), 0, 1000);

  // Choosiness: pass on thin orders while capacity is scarce, unless the
  // capacity would otherwise strand (ample capacity, or the duel's end).
  const efficiency = Math.floor((headroom * 1000) / size); // headroom/unit x1000
  const minEfficiency = BASE_MIN_EFFICIENCY + Math.floor((SCARCITY_MIN_EFFICIENCY * scarcity) / 1000);
  const capacityWouldStrand = capacity >= 2 * ordersLeft || (order >= ORDERS_PER_DUEL - 2 && headroom >= 2);
  if (efficiency < minEfficiency && !capacityWouldStrand) return null;

  // Share of the headroom to ask for, in per-mille. Seat is read but not
  // priced: simulation showed shading seat 2's bid by a point to break
  // ties costs more profit than the rare exact tie is worth.
  void seat;
  const richOrder = Math.min(efficiency, 6000); // cap the efficiency term
  const share = clamp(
    BASE_SHARE + Math.floor((SCARCITY_SHARE * scarcity) / 1000) + Math.floor((EFFICIENCY_SHARE * richOrder) / 6000),
    0,
    1000,
  );

  const profit = clamp(Math.max(1, Math.floor((share * headroom + 500) / 1000)), 1, headroom);
  return cost + profit;
}

function main(): void {
  const inputDir = '/input';
  const outputDir = '/output';
  const inputs = readdirSync(inputDir).filter((name) => name.endsWith('.in')).sort();
  if (inputs.length === 0) throw new Error('no input file in /input');
  mkdirSync(outputDir, { recursive: true });
  for (const name of inputs) {
    const text = readFileSync(join(inputDir, name), 'utf8');
    const lines = text.split('\n');
    const count = Number(lines[0]);
    const answers: string[] = [];
    for (let i = 0; i < count; i++) {
      const parts = lines[i + 1].trim().split(/\s+/).map(Number);
      const [order, size, ceiling, capacity, seat] = parts;
      const bid = move(order, size, ceiling, capacity, seat);
      answers.push(bid === null ? 'pass' : String(bid));
    }
    writeFileSync(join(outputDir, name.replace(/\.in$/, '.out')), answers.join('\n') + '\n', 'utf8');
  }
}

main();
