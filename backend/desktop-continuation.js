'use strict';

// A Codex task keeps the originator of the client that first created it.
// Consequently a thread started in VS Code can still say `codex_vscode` after
// the user opens and continues that exact thread in Codex Desktop. Keep the
// original source for ordinary VS Code activity, but let the desktop shell
// claim a live continuation as its own, independently recallable workstation.

const BUSY_STATES = new Set(['working', 'thinking']);
const FOREGROUND_GRACE_MS = 15 * 1000;

function sessionIdOf(session = {}) {
  return String(session.id || session.sessionId || session.session_id || '').trim();
}

function isBusy(session = {}) {
  return BUSY_STATES.has(String(session.state || ''));
}

function shouldClaimDesktopContinuation(session = {}, target = {}, context = {}) {
  if (target.source !== 'vscode' || !sessionIdOf(session)) return false;
  if (context.claimed === true) return true;
  if (!isBusy(session) || context.desktopAvailable === false) return false;
  // When VS Code is closed, a live `codex_vscode` transcript can only be
  // interacting through the active Codex Desktop process. This startup
  // fallback lets already-running continuations appear without requiring the
  // user to send a second prompt after LLMPET opens.
  if (context.vscodeAvailable === false) return true;
  return context.foregroundSource === 'desktop'
    && Number(context.foregroundAgeMs || Infinity) <= FOREGROUND_GRACE_MS;
}

function asDesktopContinuation(target = {}, session = {}) {
  const id = sessionIdOf(session);
  if (!id) return target;
  return {
    ...target,
    key: `desktop:continued:${id.toLowerCase()}`,
    source: 'desktop',
    sourceLabel: 'Codex Desktop',
    continuedFrom: 'vscode',
  };
}

module.exports = {
  FOREGROUND_GRACE_MS,
  sessionIdOf,
  isBusy,
  shouldClaimDesktopContinuation,
  asDesktopContinuation,
};
