import { kit } from '../design/kits';
import type { RetiredSpoof } from '../game/stats';
import type { Team } from '../game/teams';
import { el } from './dom';
import { outcomeTiles } from './spoof-card';
import { retiredLabel } from './spoof-label';
import { playedText } from './stats-text';
import { hashFor } from './tabs';
import { drawStillCell, sizeCanvas } from './warm-up-cell';

/**
 * A retired spoof's card (#100), at `#/pharm/<id>`, opened from its line on
 * the Stats tab: its name, its mark on a still disc, its outcomes, and when
 * it retired. Read-only: its skills aren't saved, so it can't warm up or
 * run drills, and a spoof off the team can't be renamed or replaced.
 * Outcomes only (Decision 7).
 */

export interface RetiredCard {
  readonly element: HTMLElement;
  readonly heading: HTMLElement;
  tick(seconds: number, steps: number): void;
  dispose(): void;
}

/** The card's cell, in CSS px: as a team spoof's card. */
const CELL_SIZE = 140;

export function createRetiredCard(team: Team, spoof: RetiredSpoof): RetiredCard {
  const element = el('article', 'spoof-card retired-card');
  // Retired spoofs are listed only on the Stats tab, so back goes there.
  const back = el('a', 'card-back', '‹ Stats');
  back.href = hashFor('stats');

  const top = el('div', 'card-top');
  const canvas = el('canvas', 'card-cell');
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = sizeCanvas(canvas, CELL_SIZE);
  if (ctx) drawStillCell(ctx, CELL_SIZE, spoof.mark, kit(team.color, 'home'));
  const heading = el('h2', 'card-name');
  heading.tabIndex = -1;
  heading.append(retiredLabel(spoof.name));
  const who = el('div', 'card-who');
  // A spoof that left before retirements were saved has no day.
  const when = spoof.retired ? `Retired ${playedText(spoof.retired.date)}` : 'Retired';
  who.append(heading, el('p', 'card-retired', when));
  top.append(canvas, who);

  element.append(back, top, outcomeTiles(spoof.totals));
  return {
    element,
    heading,
    tick() {
      // Nothing moves.
    },
    dispose() {
      // Nothing to stop.
    },
  };
}
