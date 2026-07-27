'use strict';

const assert = require('assert');
const { workTargetFor } = require('../backend/work-target');
const {
  shouldClaimDesktopContinuation,
  asDesktopContinuation,
} = require('../backend/desktop-continuation');

const continued = {
  id: 'vscode-thread-1234', originator: 'codex_vscode', state: 'thinking',
  cwd: 'C:\\workspace', sessionTitle: '继续旧任务',
};
const vscodeTarget = workTargetFor(continued);

assert.strictEqual(shouldClaimDesktopContinuation(continued, vscodeTarget, {
  desktopAvailable: true, vscodeAvailable: false,
}), true, 'a busy VS Code-origin task must become displayable when it is continued with VS Code closed');
assert.strictEqual(shouldClaimDesktopContinuation(continued, vscodeTarget, {
  desktopAvailable: true, vscodeAvailable: true, foregroundSource: 'desktop', foregroundAgeMs: 500,
}), true, 'a prompt typed in Codex Desktop must claim the continued task even while VS Code is also open');
assert.strictEqual(shouldClaimDesktopContinuation(continued, vscodeTarget, {
  desktopAvailable: true, vscodeAvailable: true, foregroundSource: 'vscode', foregroundAgeMs: 500,
}), false, 'ordinary VS Code work must keep using the one shared VS Code cat');

const desktopTarget = asDesktopContinuation(vscodeTarget, continued);
assert.deepStrictEqual({ source: desktopTarget.source, key: desktopTarget.key, continuedFrom: desktopTarget.continuedFrom }, {
  source: 'desktop', key: 'desktop:continued:vscode-thread-1234', continuedFrom: 'vscode',
}, 'a continued thread needs an independent Desktop workstation and exact task key');

console.log('desktop continuation: ok');
