// Local contract checks only: no Google requests or customer data are sent.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const receiver = fs.readFileSync(path.join(__dirname, 'ContactForm.gs'), 'utf8');
const frontend = fs.readFileSync(path.join(__dirname, '../assets/js/contact.js'), 'utf8');

function receive(mode = '') {
  let saved = false, flushed = false, released = false;
  const range = new Proxy({}, {get: (_, method) => (...args) => {
    if (method === 'setValues' && args[0][0][0] instanceof Date) saved = true;
    return range;
  }});
  const context = vm.createContext({Date, console: {error() {}},
    LockService: {getScriptLock: () => ({waitLock() {if (mode === 'lock') throw Error('Busy');}, releaseLock() {released = true;}})},
    SpreadsheetApp: {openById() {if (mode === 'permission') throw Error('Denied'); return {getSheetByName: () => mode === 'tab' ? null : {getRange: () => range, setFrozenRows() {}, getLastRow: () => 1}};}, flush() {flushed = true;}},
    HtmlService: {XFrameOptionsMode: {ALLOWALL: 'allow'}, createHtmlOutput: html => ({html, setXFrameOptionsMode() {return this;}})}
  });
  vm.runInContext(receiver, context);
  const result = context.doPost({parameter: {requestId: 'local-test', fullName: 'Local test', phone: '00000000000', spaceType: mode === 'invalid' ? '' : 'Home/Apartment', photos: '[]'}});
  const code = result.html.match(/<script>(.*?)<\/script>/s)[1];
  let message;
  vm.runInNewContext(code, {window: {top: {postMessage(value) {message = value;}}}});
  assert.equal(message.ok, mode === '');
  assert.equal(message.requestId, 'local-test');
  if (!mode) assert.ok(saved && flushed && released);
  if (mode) assert.equal(saved, false);
  if (mode !== 'lock') assert.equal(released, true);
}

async function browser(outcome) {
  const listeners = {}, windowListeners = {};
  let field, resets = 0, timer;
  const button = {disabled: false, dataset: {}, innerHTML: 'Send'};
  const status = {};
  const form = {dataset: {}, classList: {add() {}, remove() {}}, appendChild(input) {field = input;},
    addEventListener(name, fn) {listeners[name] = fn;}, checkValidity: () => true,
    querySelector: () => button, reset() {resets++;}};
  const context = {document: {getElementById: id => id === 'contact-form' ? form : id === 'form-status' ? status : null,
    querySelector: () => ({}), createElement: () => ({})},
    window: {CURTAIN_CANVAS_FORM_ENDPOINT: 'https://script.google.com/macros/s/example/exec',
      addEventListener(name, fn) {windowListeners[name] = fn;}, clearTimeout() {}, setTimeout(fn) {timer = fn;}},
    HTMLFormElement: {prototype: {submit() {}}}};
  vm.runInNewContext(frontend, context);
  await listeners.submit({preventDefault() {}});
  assert.equal(resets, 0); // Submission / iframe loading alone cannot report success.
  const message = {origin: 'https://example-script.googleusercontent.com', data: {type: 'curtaincanvas:submission', requestId: field.value, ok: true}};
  if (outcome === 'origin') message.origin = 'https://example.com';
  if (outcome === 'id') message.data.requestId = 'stale';
  if (outcome === 'error') {message.data.ok = false; message.data.message = 'Could not save';}
  if (outcome === 'timeout') timer();
  else windowListeners.message(message);
  assert.equal(resets, outcome === 'success' ? 1 : 0);
  assert.equal(context.window.dataLayer?.length || 0, outcome === 'success' ? 1 : 0);
  if (['error', 'timeout'].includes(outcome)) {assert.equal(button.disabled, false); assert.equal(status.className, 'form-status is-error');}
  if (['origin', 'id'].includes(outcome)) assert.equal(button.disabled, true);
}

(async () => {
  for (const mode of ['', 'permission', 'tab', 'lock', 'invalid']) receive(mode);
  for (const mode of ['success', 'error', 'timeout', 'origin', 'id']) await browser(mode);
  console.log('Passed 10 local receiver/frontend scenarios. Google delivery and browser integration require deployment verification.');
})();
