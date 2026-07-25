'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'renderer', 'pet.js'), 'utf8');
const main = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');

assert(source.includes("focus.textContent = '打开对应软件'"), 'the cat menu must label the action as opening the linked application');
assert(!source.includes('进入工作区'), 'the obsolete workspace wording must not remain in the cat menu');
assert(source.includes("window.pet.focusWorkTarget({"), 'opening the linked application must keep using the per-cat target focus route');
assert(source.includes('sessionId: target.sessionId'), 'the cat must pass its own task session id to the focus route');
assert(main.includes('const threadUrl = `codex://threads/${encodeURIComponent(sessionId)}`;'), 'Codex Desktop cats must open their exact technical thread deep link');
assert(main.includes('shell.openExternal(threadUrl)'), 'the exact Codex thread link must be handed to the operating system');
console.log('office open target: ok');
