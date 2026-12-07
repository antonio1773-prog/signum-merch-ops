"use strict";
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const source = readFileSync("app.js", "utf8");
const pull = source.slice(source.indexOf("async function pullRemoteState("),source.indexOf("function renderSyncStatus("));
function setup(overrides = {}) {
  const columns = [];
  const view = {
    remoteSession: { user: { id: "owner" } }, cloudGateReady: true,
    remoteWritePending: false, remotePollTimer: 1, lastRemoteCheck: 0, remoteRefreshMs: 60000,
    remotePullInFlight: false, document: { visibilityState: "visible" }, remoteStateId: "test",
    remoteUpdatedAt: "v1", remoteReady: false, state: {}, storeKey: "test",
    normalizeState: value => value, render() {}, renderSyncStatus() {},
    localStorage: { setItem() {} },
    supabaseClient: { from() { return { select(selection) { columns.push(selection); return { eq() { return { async maybeSingle() { return selection === "updated_at"
      ? { data: { updated_at: view.version || "v1" } }
      : { data: { data: { test: true }, updated_at: view.version || "v1" } }; } }; } }; } }; } },
    ...overrides
  };
  const fn = runInNewContext(pull+"\npullRemoteState",view);
  return { fn, view, columns };
}
test("una pestaña oculta o una sesión cerrada no consulta", async () => {
  const a = setup({ document: { visibilityState: "hidden" } });
  await a.fn(); assert.deepEqual(a.columns, []);
  const b = setup({ remoteSession: null });
  await b.fn(); assert.deepEqual(b.columns, []);
});
test("estado sin cambios: pide solo la versión y limita llamadas consecutivas", async () => {
  const a = setup(); await a.fn(); await a.fn();
  assert.deepEqual(a.columns, ["updated_at"]);
});
test("solo descarga el estado completo al iniciar o detectar una versión nueva", async () => {
  const a = setup(); await a.fn(true);
  assert.deepEqual(a.columns, ["data,updated_at"]);
  const b = setup({ version: "v2" }); await b.fn();
  assert.deepEqual(b.columns, ["updated_at", "data,updated_at"]);
  assert.equal(b.view.remoteUpdatedAt, "v2");
});
