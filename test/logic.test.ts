import { test } from "node:test";
import assert from "node:assert/strict";
import { appLink, checkForm, downloadName, envelopeData, errorLine, isPdf, keyPrint, sentWords, statusOf, titleFromPath, validKey, waitingFor, words, type Envelope } from "../src/lib/logic";

test("keys", () => {
  assert.equal(validKey("zs_test_abcdefgh2345_" + "Ab3".repeat(13) + "X"), true);
  for (const k of ["", "zs_live_x", "invented_live_" + "a".repeat(40)]) assert.equal(validKey(k), false);
});

test("the form: what is missing or wrong, field by field", () => {
  assert.deepEqual(checkForm({ file: "/Users/ines/lease.pdf", title: "Lease", signers: [{ name: "Ines Duarte", email: "ines@example.com" }, { name: "", email: "" }] }), {});
  const e = checkForm({ title: "", signers: [{ name: "I", email: "nope" }, { name: "Tomas Novak", email: "NOPE" }] });
  assert.deepEqual(Object.keys(e).sort(), ["email1", "email2", "file", "name1", "title"]);
  assert.equal(checkForm({ file: "x", title: "x", signers: [{ name: "A B", email: "a@example.com" }, { name: "C D", email: "A@example.com" }] }).email2, "This address is already in the list.");
  assert.equal(checkForm({ file: "x", title: "x", signers: [{ name: "", email: "" }, { name: "", email: "" }] }).name1, "Add the person who signs.");
});

test("the API body", () => {
  assert.deepEqual(envelopeData({ title: " Lease ", signers: [{ name: "Ines Duarte", email: "Ines@Example.com" }, { name: "", email: "" }], message: "" }, true), {
    title: "Lease",
    recipients: [{ name: "Ines Duarte", email: "ines@example.com", role: "signer" }],
    send: true,
    auto_fields: "last_page",
  });
  const draft = envelopeData({ title: "Lease", signers: [{ name: "Ines Duarte", email: "ines@example.com" }], message: "Hi" }, false);
  assert.equal(draft.send, false);
  assert.equal("auto_fields" in draft, false);
  assert.equal(draft.message, "Hi");
});

test("names, links, errors, statuses", () => {
  assert.equal(titleFromPath("/Users/ines/Docs/harbor-lane_lease.pdf"), "harbor lane lease");
  assert.equal(titleFromPath("C:\\x\\a.PDF"), "a");
  assert.equal(isPdf(new TextEncoder().encode("%PDF-1.7")), true);
  assert.equal(isPdf(new TextEncoder().encode("PK\u0003\u0004")), false);
  assert.equal(appLink("env_" + "ab".repeat(16)), "https://zuvosign.com/app/documents?id=abababab-abab-abab-abab-abababababab");
  assert.equal(appLink("../x"), "https://zuvosign.com/app/documents");
  assert.equal(errorLine(403, { error: { message: "ZuvoSign has paused this app for now." } }), "[403] ZuvoSign has paused this app for now.");
  assert.equal(downloadName('Lease: "A/B"'), "Lease AB (signed).pdf");
  assert.equal(statusOf("voided").label, "Revoked");
  assert.equal(statusOf("odd").label, "Waiting");
  const e = { id: "env_x", title: "t", status: "sent", created_at: "", sent_at: null, completed_at: null, recipients: [
    { id: "1", name: "Ines Duarte", email: "i@example.com", role: "signer", status: "signed" },
    { id: "2", name: "Tomas Novak", email: "t@example.com", role: "signer", status: "viewed" },
    { id: "3", name: "Mira Patel", email: "m@example.com", role: "signer", status: "sent" },
    { id: "4", name: "Office", email: "o@example.com", role: "cc", status: "sent" },
  ] } as Envelope;
  assert.equal(waitingFor(e), "Tomas Novak and 1 more");
  assert.equal(waitingFor({ ...e, status: "completed" }), "");
});

test("macOS and Windows words", () => {
  assert.equal(words("darwin").files, "Finder");
  assert.equal(words("win32").files, "File Explorer");
  assert.equal(titleFromPath("C:\\Users\\ines\\harbor-lane_lease.pdf"), "harbor lane lease");
});

test("the key's fingerprint and the words for a test key", () => {
  const test = "zs_test_abcdefgh2345_" + "Ab3".repeat(13) + "X";
  const live = test.replace("test", "live");
  assert.match(keyPrint(test), /^[0-9a-f]{16}$/);
  assert.equal(keyPrint(test), keyPrint(` ${test} `));
  assert.notEqual(keyPrint(test), keyPrint(live));
  assert.match(sentWords(test).sentLine, /nobody was emailed/);
  assert.match(sentWords(test).remindedLine, /nobody was emailed/);
  assert.match(sentWords(live).sentLine, /emailed it/);
});
