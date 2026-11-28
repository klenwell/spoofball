import { kit } from '../design/kits';
import { canReplace, moveSpoof } from '../game/pharm';
import { PROSPECTS } from '../game/roster';
import { retiredSpoofs } from '../game/stats';
import { SPOOFS_PER_TEAM, type Team } from '../game/teams';
import { startWarmUp, stepWarmUp, warmUpSeed, type WarmUp } from '../game/warm-up';
import {
  STORAGE_PROBLEM_TEXT,
  type RedraftProblem,
  type RosterResult,
  type SaveResult,
  type StatsResult,
  type SwapResult,
} from '../storage/saved-team';
import type { Panel, PanelDetail } from './app-shell';
import { el, newSeed, teamLogo } from './dom';
import { COMBINE_HASH, NEW_TEAM_HASH, PROSPECTS_HASH, cardHash } from './routes';
import { createReplaceView, type ReplaceView } from './replace-spoof';
import { createRetiredCard, type RetiredCard } from './retired-card';
import { createSpoofCard, type SpoofCard } from './spoof-card';
import { hashFor } from './tabs';
import { spoofLabel } from './spoof-label';
import { draftPicksText, recordText, rosterOutcomeText } from './stats-text';
import {
  WARM_UP_FRAMES_PER_SECOND,
  WARM_UP_MAX_CATCH_UP,
  drawWarmUpCell,
  sizeCanvas,
} from './warm-up-cell';

/**
 * The Pharm tab's roster (#108, wireframe 1): your team and its record, your
 * draft picks, and a row for each spoof, moving in its cell as in the
 * combine, with its outcomes. Outcomes only (Decision 7).
 *
 * The rows' order is the bench order in the next match (the owner, #105):
 * drag a row by its handle, or use its Move up and Move down buttons. Each
 * change is saved at once, and not while a match is in progress.
 *
 * Tapping a row, or its name, opens the spoof's card (#109): the same screen
 * shows it, at `#/pharm/<id>`.
 *
 * **Re-draft the team** (#111), at the bottom, asks first, then opens a full
 * combine. With a re-draft in progress, it's **Continue the re-draft** and
 * **Discard the re-draft** instead. It isn't offered while a new team's
 * draft is in progress, or during a match, when only Discard stays.
 */

/** Re-drafting the team (#111), from the app shell, which holds the draft in progress. */
export interface RedraftHooks {
  /** The draft in progress: a re-draft of this team, a new team's, or none. */
  readonly draftInProgress: () => 'redraft' | 'new-team' | null;
  /** Begins a re-draft and saves it; says whether it began. */
  readonly begin: () =>
    { readonly ok: true } | { readonly ok: false; readonly problem: RedraftProblem };
  /** Throws the re-draft in progress away; says whether that was saved. */
  readonly discard: () => SaveResult;
}

export interface PharmScreenOptions {
  /** The team in play when the screen was built. */
  readonly team: Team;
  /** Whether it's the team saved in this browser: only it has a Pharm (#105). */
  readonly isSaved: boolean;
  readonly loadStats: () => StatsResult;
  readonly loadRoster: () => RosterResult;
  /** Whether a match is in progress: the order can't change then. */
  readonly matchInProgress: () => boolean;
  /** Saves the team as changed (a new order, a name, a mark) and puts it in play; says whether it was saved. */
  readonly onChange: (team: Team) => SaveResult;
  /** Swaps a prospect in for a spoof (#110), saving it all, and puts the team in play. */
  readonly onSwap: (prospectId: string, spoofId: string) => SwapResult;
  readonly redraft: RedraftHooks;
}

/** Why a re-draft couldn't begin (#111). */
const REDRAFT_PROBLEM_TEXT: Readonly<Record<RedraftProblem, string>> = {
  ...STORAGE_PROBLEM_TEXT,
  'match-in-progress': 'A match is in progress: finish it first.',
  'draft-in-progress': 'Another draft is in progress.',
  'no-redraft': "The re-draft isn't in progress any more.",
};

/** A warm-up cell's size on the roster, in CSS px. */
const CELL_SIZE = 52;
/** At most this much real time moves a drill on in one frame, after a stall, as in the combine. */
const MAX_DRILL_STEP = 0.1;

interface Row {
  readonly id: string;
  readonly element: HTMLLIElement;
  readonly ctx: CanvasRenderingContext2D | null;
}

export function createPharmScreen(options: PharmScreenOptions): Panel {
  const { isSaved, loadStats, loadRoster, matchInProgress, onChange, onSwap, redraft } = options;
  let team = options.team;
  const root = el('div', 'pharm-screen');
  const teamKit = kit(team.color, 'home');
  /** Each spoof's warm-up, by id, so a reorder doesn't restart it. */
  const warmUps = new Map<string, WarmUp>();
  const seed = newSeed();
  let warmUpsStarted = 0;
  /**
   * A warm-up for each spoof on the team, and none for one that has left:
   * a spoof swapped in (#110) gets its own, or its cell stays blank (#121 QA).
   */
  function keepWarmUps(): void {
    for (const spoof of team.spoofs) {
      if (warmUps.has(spoof.id)) continue;
      warmUps.set(spoof.id, startWarmUp(spoof, warmUpSeed(seed, warmUpsStarted)));
      warmUpsStarted += 1;
    }
    for (const id of warmUps.keys()) {
      if (!team.spoofs.some((s) => s.id === id)) warmUps.delete(id);
    }
  }
  keepWarmUps();
  let rows: Row[] = [];
  /** A spoof's card (#109), a retired spoof's (#100) or a replace screen (#110) on screen, or null for the roster. */
  let card: SpoofCard | ReplaceView | RetiredCard | null = null;
  /** A line under the roster when a new order couldn't be saved, until one is. */
  const message = el('p', 'pharm-message');
  message.setAttribute('role', 'status');

  function render(focus?: { id: string; button: 'up' | 'down' }): void {
    if (!isSaved) {
      root.replaceChildren(quickStartNote());
      rows = [];
      return;
    }
    keepWarmUps();
    const stats = loadStats();
    const roster = loadRoster();
    const locked = matchInProgress();
    const section = el('section', 'pharm-team');
    section.append(header(stats), picks(roster), rosterList(stats, locked));
    if (locked) {
      section.append(
        el('p', 'pharm-note', 'A match is in progress: finish it to change the order.'),
      );
    }
    section.append(message, redraftSection(locked));
    root.replaceChildren(section);
    if (focus) {
      const row = rows.find((r) => r.id === focus.id);
      const button = row?.element.querySelector<HTMLButtonElement>(`.roster-move-${focus.button}`);
      // At an end, that button is disabled: the other one takes focus.
      const target =
        button && !button.disabled
          ? button
          : row?.element.querySelector<HTMLButtonElement>('.roster-move:not(:disabled)');
      target?.focus();
    }
    for (const row of rows) drawRow(row);
  }

  /** Your prospects, to scout, with no swapping (the owner, #110 QA). */
  function renderProspects(): void {
    if (!isSaved) {
      window.location.replace(hashFor('pharm'));
      return;
    }
    const roster = loadRoster();
    card = createReplaceView({
      team,
      spoofId: null,
      roster: roster.ok ? roster.roster : null,
      locked: matchInProgress(),
    });
    rows = [];
    root.replaceChildren(card.element);
  }

  /**
   * A spoof's card (#109), or with `replace`, its replace screen (#110). A
   * retired spoof's card is read-only (#100), and it has no replace screen.
   * The roster for a spoof that was never on the team.
   */
  function renderCard(spoofId: string, replace = false): void {
    if (isSaved && !replace && !team.spoofs.some((s) => s.id === spoofId)) {
      const stats = loadStats();
      const retired = stats.ok
        ? retiredSpoofs(stats.stats, team).find((s) => s.id === spoofId)
        : undefined;
      if (retired) {
        card = createRetiredCard(team, retired);
        rows = [];
        root.replaceChildren(card.element);
        return;
      }
    }
    if (!isSaved || !team.spoofs.some((s) => s.id === spoofId)) {
      // A real navigation, without a history entry: the shell routes to the
      // roster, with the tab's intro back (#120 review).
      window.location.replace(hashFor('pharm'));
      return;
    }
    if (replace) {
      const roster = loadRoster();
      card = createReplaceView({
        team,
        spoofId,
        roster: roster.ok ? roster.roster : null,
        locked: matchInProgress(),
        onSwap: (prospectId) => {
          const swapped = onSwap(prospectId, spoofId);
          if (swapped.ok) team = swapped.team;
          return swapped;
        },
      });
      rows = [];
      root.replaceChildren(card.element);
      return;
    }
    const stats = loadStats();
    const roster = loadRoster();
    const locked = matchInProgress();
    card = createSpoofCard({
      team,
      spoofId,
      stats: stats.ok ? stats.stats : null,
      locked,
      // Only when a swap can happen (the owner, #110 QA).
      canReplace: roster.ok && !locked && canReplace(team, roster.roster, spoofId),
      onChange: (next) => {
        const saved = onChange(next);
        if (saved.ok) team = next;
        return saved;
      },
    });
    rows = [];
    root.replaceChildren(card.element);
  }

  // --- Re-drafting (#111) ------------------------------------------------------
  /** What the roster offers for a re-draft, at the bottom. */
  function redraftSection(locked: boolean): HTMLElement {
    const box = el('div', 'pharm-redraft');
    const status = el('p', 'pharm-message');
    status.setAttribute('role', 'status');
    const inProgress = redraft.draftInProgress();
    if (inProgress === 'new-team') {
      // A link back to that draft (the owner, #111 QA; built in #112).
      const note = el('p', 'pharm-note');
      const resume = el('a', undefined, "A new team's draft is in progress");
      resume.href = COMBINE_HASH;
      note.append(resume, ", so you can't re-draft this team now.");
      box.append(note);
      return box;
    }
    const actions = el('div', 'pharm-redraft-actions');
    if (inProgress === 'redraft' && !locked) {
      const resume = el('a', 'button button-primary', 'Continue the re-draft');
      resume.href = COMBINE_HASH;
      actions.append(resume);
    } else if (inProgress === null && !locked) {
      const start = el('button', 'button', 'Re-draft the team');
      start.type = 'button';
      const dialog = createRedraftDialog();
      start.addEventListener('click', () => {
        dialog.open(start, status);
      });
      actions.append(start);
      box.append(dialog.element);
    }
    if (inProgress === 'redraft') {
      const discard = el('button', 'button', 'Discard the re-draft');
      discard.type = 'button';
      discard.addEventListener('click', () => {
        const discarded = redraft.discard();
        if (!discarded.ok) {
          status.textContent = `The re-draft couldn't be discarded. ${STORAGE_PROBLEM_TEXT[discarded.problem]}`;
          return;
        }
        render();
        root.querySelector<HTMLElement>('.pharm-redraft .button')?.focus();
      });
      actions.append(discard);
    }
    if (locked) {
      box.append(el('p', 'pharm-note', 'A match is in progress: finish it to re-draft the team.'));
    } else if (inProgress === 'redraft') {
      box.append(el('p', 'pharm-note', 'Your re-draft is waiting in the combine.'));
    }
    if (actions.childElementCount > 0) box.prepend(actions);
    box.append(status);
    return box;
  }

  /**
   * The warning before a re-draft (#111): what goes and what stays. A modal
   * `<dialog>`, with **Keep my team** focused first, so a stray Enter
   * changes nothing.
   */
  function createRedraftDialog() {
    const dialog = el('dialog', 'confirm-dialog');
    const title = el('h2', 'confirm-title');
    title.id = 'redraft-title';
    const body = el('p', 'confirm-body');
    body.id = 'redraft-body';
    dialog.setAttribute('aria-labelledby', title.id);
    dialog.setAttribute('aria-describedby', body.id);
    const keep = el('button', 'button', 'Keep my team');
    keep.type = 'button';
    const go = el('button', 'button button-primary', 'Re-draft');
    go.type = 'button';
    const actions = el('div', 'confirm-actions');
    actions.append(keep, go);
    dialog.append(title, body, actions);
    let opener: HTMLElement | null = null;
    let status: HTMLElement | null = null;
    keep.addEventListener('click', () => {
      dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (dialog.returnValue !== 'redraft') opener?.focus();
    });
    go.addEventListener('click', () => {
      dialog.returnValue = 'redraft';
      dialog.close();
      const begun = redraft.begin();
      if (begun.ok) {
        window.location.hash = COMBINE_HASH;
        return;
      }
      if (status)
        status.textContent = `The re-draft couldn't begin. ${REDRAFT_PROBLEM_TEXT[begun.problem]}`;
      opener?.focus();
    });
    return {
      element: dialog,
      open(from: HTMLElement, line: HTMLElement): void {
        opener = from;
        status = line;
        title.textContent = `Re-draft ${team.name}?`;
        body.textContent = `You'll pick ${String(SPOOFS_PER_TEAM)} new spoofs in a full combine. When you finish, your ${String(SPOOFS_PER_TEAM)} spoofs retire, keeping their lines on the Stats tab, and your record and draft picks start over. ${team.name} keeps its name, color, logo and join date. Nothing changes until you finish.`;
        dialog.returnValue = '';
        dialog.showModal();
        keep.focus();
      },
    };
  }

  function header(stats: StatsResult): HTMLElement {
    const head = el('div', 'pharm-header');
    const name = el('h2', 'pharm-team-name');
    name.append(teamLogo(team.logo), ` ${team.name}`);
    const record = stats.ok
      ? `Record ${recordText(stats.stats.results)}`
      : "Your team's record couldn't be read.";
    head.append(name, el('p', 'pharm-record', record));
    return head;
  }

  function picks(roster: RosterResult): HTMLElement {
    const box = el('div', 'pharm-picks');
    if (!roster.ok) {
      box.append(el('p', 'pharm-picks-note', "Your draft picks couldn't be read."));
      return box;
    }
    const text = draftPicksText(roster.roster.prospects.length, PROSPECTS);
    const marks = el('span', 'pharm-picks-marks', text.marks);
    marks.setAttribute('aria-hidden', 'true');
    const line = el('p', 'pharm-picks-line');
    line.append(
      el('span', 'pharm-picks-title', 'Draft picks'),
      marks,
      el('span', 'visually-hidden', `${text.label}.`),
      el('span', 'pharm-picks-note', ` · ${text.note}`),
    );
    box.append(
      line,
      el('p', 'pharm-picks-help', 'Each loss brings a pick: a prospect you can scout.'),
    );
    // Your prospects, to scout before you can swap one in (the owner, #110 QA).
    if (roster.roster.prospects.length > 0) {
      const scout = el('a', 'button pharm-scout', 'Scout prospects');
      scout.href = PROSPECTS_HASH;
      box.append(scout);
    }
    return box;
  }

  function rosterList(stats: StatsResult, locked: boolean): HTMLElement {
    const list = el('ol', 'roster-list');
    list.setAttribute('aria-label', 'Your spoofs, in bench order');
    rows = team.spoofs.map((spoof, index) => {
      const item = el('li', 'roster-row');
      item.dataset.id = spoof.id;
      const handle = el('span', 'roster-handle', '⠿');
      handle.setAttribute('aria-hidden', 'true');
      handle.hidden = locked;
      const canvas = el('canvas', 'roster-cell');
      canvas.setAttribute('aria-hidden', 'true');
      const ctx = sizeCanvas(canvas, CELL_SIZE);
      const who = el('div', 'roster-who');
      const totals = stats.ok ? stats.stats.spoofs[spoof.id] : undefined;
      // The name opens the spoof's card (#109); so does a tap anywhere else on the row.
      const link = el('a', 'roster-name');
      link.href = cardHash(spoof.id);
      link.append(spoofLabel(spoof));
      item.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('a, button, .roster-handle'))
          return;
        window.location.hash = cardHash(spoof.id);
      });
      who.append(link, el('span', 'roster-outcomes', stats.ok ? rosterOutcomeText(totals) : ''));
      const moves = el('div', 'roster-moves');
      moves.append(
        moveButton(spoof.id, spoof.name, 'up', locked || index === 0),
        moveButton(spoof.id, spoof.name, 'down', locked || index === team.spoofs.length - 1),
      );
      item.append(handle, canvas, who, moves);
      if (!locked) dragByHandle(handle, item, list);
      return { id: spoof.id, element: item, ctx };
    });
    list.append(...rows.map((r) => r.element));
    return list;
  }

  function moveButton(
    id: string,
    name: string,
    way: 'up' | 'down',
    disabled: boolean,
  ): HTMLButtonElement {
    const button = el('button', `roster-move roster-move-${way}`, way === 'up' ? '▲' : '▼');
    button.type = 'button';
    button.disabled = disabled;
    button.setAttribute('aria-label', `Move ${name} ${way}`);
    button.addEventListener('click', () => {
      const index = team.spoofs.findIndex((s) => s.id === id);
      reorder(id, way === 'up' ? index - 1 : index + 1, { id, button: way });
    });
    return button;
  }

  /** Moves a spoof, saving the new order at once; on failure, the order stays and the reason shows. */
  function reorder(
    id: string,
    toIndex: number,
    focus?: { id: string; button: 'up' | 'down' },
  ): void {
    if (matchInProgress()) {
      render(focus);
      return;
    }
    const next = moveSpoof(team, id, toIndex);
    if (next === team) {
      render(focus);
      return;
    }
    const saved = onChange(next);
    if (saved.ok) {
      team = next;
      message.textContent = '';
    } else {
      message.textContent = `The new order couldn't be saved. ${STORAGE_PROBLEM_TEXT[saved.problem]}`;
    }
    render(focus);
  }

  /**
   * Drag a row by its handle: the row follows the pointer past its
   * neighbors' middles, and the order is saved when it's let go. Only the
   * handle takes the pointer (`touch-action: none` in app.css), so the rest
   * of the row still scrolls the page on a phone.
   */
  function dragByHandle(handle: HTMLElement, item: HTMLLIElement, list: HTMLOListElement): void {
    handle.addEventListener('pointerdown', (down) => {
      // Only the main button of the first pointer: a right-click's menu could
      // swallow the pointerup and leave the row following the mouse (#119 review).
      if (!down.isPrimary || down.button !== 0) return;
      down.preventDefault();
      item.classList.add('is-dragging');
      // Followed on the window, not by pointer capture: moving the row in the
      // page releases capture, which stopped a touch drag after one row.
      const drag = new AbortController();
      const ours = (event: PointerEvent) => event.pointerId === down.pointerId;
      window.addEventListener(
        'pointermove',
        (event) => {
          if (!ours(event)) return;
          // Past as many neighbors as the pointer has crossed, for a quick drag.
          for (;;) {
            const prev = item.previousElementSibling;
            const next = item.nextElementSibling;
            if (prev && event.clientY < middle(prev)) list.insertBefore(item, prev);
            else if (next && event.clientY > middle(next)) list.insertBefore(next, item);
            else break;
          }
        },
        { signal: drag.signal },
      );
      const end = (event: PointerEvent) => {
        if (!ours(event)) return;
        drag.abort();
        item.classList.remove('is-dragging');
        reorder(item.dataset.id ?? '', [...list.children].indexOf(item));
      };
      window.addEventListener('pointerup', end, { signal: drag.signal });
      window.addEventListener('pointercancel', end, { signal: drag.signal });
    });
  }

  function middle(element: Element): number {
    const box = element.getBoundingClientRect();
    return box.top + box.height / 2;
  }

  // --- The warm-ups ------------------------------------------------------------
  function drawRow(row: Row): void {
    const warmUp = warmUps.get(row.id);
    const spoof = team.spoofs.find((s) => s.id === row.id);
    if (!row.ctx || !warmUp || !spoof) return;
    drawWarmUpCell(row.ctx, CELL_SIZE, warmUp, spoof.mark, teamKit);
  }

  let raf = 0;
  let last = 0;
  let owed = 0;
  let running = false;

  function frame(now: number): void {
    if (!running) return;
    const elapsedSeconds = Math.max(0, (now - last) / 1000);
    owed += elapsedSeconds * WARM_UP_FRAMES_PER_SECOND;
    last = now;
    const steps = Math.min(Math.floor(owed), WARM_UP_MAX_CATCH_UP);
    owed = Math.min(owed - steps, 1);
    // Only the drills are clamped after a stall, as in the combine; warm-ups catch up.
    if (card) card.tick(Math.min(elapsedSeconds, MAX_DRILL_STEP), steps);
    else if (steps > 0) {
      for (const [id, warmUp] of warmUps) {
        let next = warmUp;
        for (let s = 0; s < steps; s += 1) next = stepWarmUp(next);
        warmUps.set(id, next);
      }
      for (const row of rows) drawRow(row);
    }
    raf = requestAnimationFrame(frame);
  }

  function start(): void {
    if (running || document.hidden || !isSaved) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop(): void {
    running = false;
    cancelAnimationFrame(raf);
  }

  const lifetime = new AbortController();
  let shown = false;
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) stop();
      else if (shown) start();
    },
    { signal: lifetime.signal },
  );

  return {
    element: root,
    // On a card, its spoof's name is the heading the shell moves focus to.
    get heading() {
      return card?.heading;
    },
    // A spoof's card (#109) or replace screen (#110); without one, the roster.
    show: (detail?: PanelDetail) => {
      shown = true;
      card?.dispose();
      card = null;
      if (detail === undefined) render();
      else if ('prospects' in detail) renderProspects();
      else renderCard(detail.spoofId, detail.replace === true);
      start();
    },
    hide: () => {
      shown = false;
      stop();
      card?.dispose();
    },
    dispose: () => {
      shown = false;
      stop();
      card?.dispose();
      lifetime.abort();
    },
  };
}

/** For the quick start's Spoofs, who have no Pharm (#105). */
function quickStartNote(): HTMLElement {
  const note = el('div', 'stats-note');
  const create = el('a', 'button button-primary', 'Create your team');
  create.href = NEW_TEAM_HASH;
  note.append(
    el(
      'p',
      undefined,
      'The Pharm is for a team you create. Create your own team to manage its roster.',
    ),
    create,
  );
  return note;
}
