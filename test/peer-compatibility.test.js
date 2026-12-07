'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadIntegration, createAdapter } = require('../lib/ha-adapter');
const PACKAGE = 'node-red-contrib-home-assistant-websocket';

test('peer contract covers stable 0.x providers with a runtime API contract without a direct dependency', () => {
    const metadata = require('../package.json');
    assert.equal(metadata.peerDependencies[PACKAGE], '>=0.80.3 <1.0.0');
    assert.equal(metadata.dependencies?.[PACKAGE], undefined);
    assert.equal(require('../package-lock.json').packages[''].peerDependencies[PACKAGE], metadata.peerDependencies[PACKAGE]);
});

for (const [version, supported] of [
    ['0.80.2', false], ['0.80.3', true], ['0.80.4', true],
    ['0.81.0', true], ['0.81.1', true], ['0.81.0-beta.1', false],
    ['0.82.0', true], ['0.82.1', true], ['0.83.0', true], ['0.83.1', true],
    ['0.83.0-beta.1', false], ['0.83.0+local', true], ['0.83.01', false],
    ['0.84.0-beta.1', false], ['0.84.0', true], ['0.85.0', true], ['0.85.2', true],
    ['0.86.0', true], ['0.100.0', true], ['0.999.999', true],
    ['0.79.99', false], ['0.085.0', false], ['0.85.0-beta.1', false],
    ['0.85.0+', false], ['0.85.9007199254740992', false], ['1.0.0', false], ['1.0.0-rc.1', false]
]) {
    test(`runtime provider version guard: ${version} ${supported ? 'accepted' : 'rejected'}`, t => {
        const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-light-peer-'));
        t.after(() => fs.rmSync(userDir, { recursive: true, force: true }));
        const directory = path.join(userDir, 'node_modules', PACKAGE);
        fs.mkdirSync(path.join(directory, 'dist', 'homeAssistant'), { recursive: true });
        fs.writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ name: PACKAGE, version }));
        fs.writeFileSync(path.join(directory, 'dist', 'homeAssistant', 'index.js'), 'exports.getHomeAssistant = () => {};');
        const RED = { settings: { userDir } };
        if (supported) assert.equal(typeof loadIntegration(RED).getHomeAssistant, 'function');
        else assert.throws(() => loadIntegration(RED), /Unsupported HA contrib/);
    });
}

for (const [name, source, metadata] of [
    ['missing module', undefined], ['null export', 'module.exports = null;'],
    ['missing accessor', 'exports.otherAPI = () => {};'], ['module load error', 'throw Error("private-loader-detail");'],
    ['null metadata', '', 'null'], ['invalid version metadata', '', '{"version":{}}'],
    ['malformed metadata', '', '{not-json}']
]) {
    test(`provider loading fails with a controlled diagnostic: ${name}`, t => {
        const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-light-contract-'));
        t.after(() => fs.rmSync(userDir, { recursive: true, force: true }));
        const directory = path.join(userDir, 'node_modules', PACKAGE);
        fs.mkdirSync(path.join(directory, 'dist', 'homeAssistant'), { recursive: true });
        fs.writeFileSync(path.join(directory, 'package.json'), metadata ?? JSON.stringify({ name: PACKAGE, version: '0.100.0' }));
        if (source !== undefined) fs.writeFileSync(path.join(directory, 'dist', 'homeAssistant', 'index.js'), source);
        assert.throws(() => loadIntegration({ settings: { userDir } }), error => {
            assert.equal(error.eventType, 'unsupported');
            assert.doesNotMatch(error.message, /private-loader-detail|Cannot read|SyntaxError/);
            return true;
        });
    });
}

test('a later unlisted 0.x provider with the same API can dispatch without a SW Light version edit', async t => {
    const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-light-future-'));
    t.after(() => fs.rmSync(userDir, { recursive: true, force: true }));
    const directory = path.join(userDir, 'node_modules', PACKAGE);
    fs.mkdirSync(path.join(directory, 'dist', 'homeAssistant'), { recursive: true });
    fs.writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ name: PACKAGE, version: '0.100.0' }));
    fs.writeFileSync(path.join(directory, 'dist', 'homeAssistant', 'index.js'), `
        const { EventEmitter } = require('node:events');
        const calls = exports.calls = [];
        const ha = { isConnected: true, eventBus: new EventEmitter(), websocket: {
            isStatesLoaded: true, getState: id => ({ entity_id: id, state: 'off' }),
            getStates: () => ({}), getServices: () => ({}), send: async () => ({}),
            subscribeMessage: async () => () => {}, callService: async (...args) => { calls.push(args); }
        } };
        exports.getHomeAssistant = () => ha;
    `);
    const RED = { settings: { userDir }, nodes: { getNode: () => ({ type: 'server', config: {} }) } };
    const integration = loadIntegration(RED), adapter = createAdapter(RED, 'selected');
    try {
        await adapter.resolve();
        assert.equal(adapter.connected(), true);
        await adapter.call('light', 'turn_on', { brightness: 179 }, { entity_id: 'light.example' });
        assert.deepEqual(integration.calls, [['light', 'turn_on', { brightness: 179 }, { entity_id: 'light.example' }]]);
    } finally { await adapter.close(); }
});
