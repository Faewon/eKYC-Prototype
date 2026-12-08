import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";

function loadDbSandbox() {
  const store = new Map();
  const sandbox = {
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
      clear: () => store.clear(),
    },
    window: null,
    Date,
    Math,
    JSON,
    Object,
    Array,
    Number,
    String,
  };
  sandbox.window = sandbox;
  const code = fs.readFileSync(path.resolve("app-db.js"), "utf8");
  vm.runInNewContext(code, sandbox);
  return sandbox.ABC_DB;
}

test("default seed initializes applications, catalogs, rules, and users", () => {
  const db = loadDbSandbox();
  const data = db.load();
  assert.ok(data.applications.length >= 6);
  assert.ok(data.users.length >= 4);
  assert.ok(data.catalogs["Lý do từ chối"].length >= 4);
  assert.equal(data.rules.ekycMinScore, 0.85);
});

test("createDraft creates once and resumes existing draft for same phone", () => {
  const db = loadDbSandbox();
  const first = db.createDraft("0901234567");
  assert.equal(first.resumed, false);
  assert.equal(first.app.status, "DRAFT");

  const second = db.createDraft("0901234567");
  assert.equal(second.resumed, true);
  assert.equal(second.app.id, first.app.id);
});

test("submitApplication auto-approves clean customer and generates account number", () => {
  const db = loadDbSandbox();
  const { app } = db.createDraft("0901234568");
  const submitted = db.submitApplication(app.id, {
    fullName: "NGUYỄN MINH KHANG",
    cccd: "001099011223",
    job: "Nhân viên văn phòng",
  });
  assert.equal(submitted.status, "COMPLETED");
  assert.match(submitted.accountNumber, /^1019\d{6}$/);
  assert.equal(submitted.balance, 5000000);
});

test("submitApplication routes CIF conflict and freelance AML according to Rule Engine", () => {
  const db = loadDbSandbox();
  const { app: cifApp } = db.createDraft("0908887771");
  const res1 = db.submitApplication(cifApp.id, {
    fullName: "PHẠM MINH TUẤN",
    cccd: "001088045122", // Existing CIF0023456 with different phone
    job: "Nhân viên văn phòng",
  });
  assert.equal(res1.status, "UNDER_REVIEW");
  assert.equal(res1.queue, "KYC – Định danh");

  const { app: amlApp } = db.createDraft("0908887772");
  const res2 = db.submitApplication(amlApp.id, {
    fullName: "LÊ VĂN HẢI",
    cccd: "001093099887",
    job: "Kinh doanh tự do",
  });
  assert.equal(res2.status, "UNDER_REVIEW");
  assert.equal(res2.queue, "AML / Rủi ro");
  assert.equal(res2.tier2, true);
});

test("transferMoney enforces daily eKYC limit and card lock", () => {
  const db = loadDbSandbox();
  const id = "APP-20261201-000123";
  db.updateLimit(id, 1000000);

  const over = db.transferMoney(id, "Test User", 2000000, "Over limit");
  assert.ok(over.error);

  const ok = db.transferMoney(id, "Test User", 500000, "Within limit");
  assert.ok(ok.app);
  assert.equal(ok.app.balance, 15350000);

  db.toggleCardLock(id);
  const locked = db.transferMoney(id, "Test User", 100000, "While locked");
  assert.ok(locked.error);
});

test("savings pots move money without breaking accounting and prevent deleting non-empty pot", () => {
  const db = loadDbSandbox();
  const id = "APP-20261201-000123";
  db.createPot(id, "Mua laptop", 15000000);
  const acct = db.load().applications.find(a => a.id === id);
  const pot = acct.pots.find(p => p.name === "Mua laptop");
  assert.ok(pot);

  db.movePotMoney(id, pot.id, 1000000, "in");
  assert.equal(db.deletePot(id, pot.id), null);

  db.movePotMoney(id, pot.id, 1000000, "out");
  assert.ok(db.deletePot(id, pot.id));
});

test("portalAction approve, reconcile, and bulkPortalAction update state and audit logs", () => {
  const db = loadDbSandbox();
  const beforeLogs = db.load().auditLogs.length;

  const approved = db.portalAction("APP-20261201-000009", "Lê Văn Cường", "approve", { note: "Verified CIF" });
  assert.equal(approved.status, "COMPLETED");
  assert.match(approved.accountNumber, /^1019\d{6}$/);

  const reconciled = db.portalAction("APP-20261201-000017", "Trần Thị Bình", "reconcile");
  assert.equal(reconciled.status, "COMPLETED");

  db.bulkPortalAction(["APP-20261201-000012"], "Lê Văn Cường", "claim");
  const claimed = db.load().applications.find(a => a.id === "APP-20261201-000012");
  assert.equal(claimed.owner, "Lê Văn Cường");
  assert.ok(db.load().auditLogs.length >= beforeLogs + 3);
});

test("computeRisk returns higher score for CIF conflict / AML cases than clean cases", () => {
  const db = loadDbSandbox();
  const data = db.load();
  const clean = data.applications.find(a => a.id === "APP-20261201-000123");
  const aml = data.applications.find(a => a.id === "APP-20261201-000012");
  const rClean = db.computeRisk(clean, data);
  const rAml = db.computeRisk(aml, data);
  assert.ok(rAml.score > rClean.score);
  assert.equal(rAml.signals.length, 4);
});
