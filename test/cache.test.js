const test = require("node:test");
const assert = require("node:assert");
const lt = require("../src/index.js");

test("同一模板命中同一缓存函数", () => {
  const f1 = lt("{$d.a}", "myid");
  const f2 = lt("{$d.a}", "myid");
  assert.strictEqual(f1, f2);
  assert.strictEqual(f1({ a: 1 }) + "|" + f2({ a: 2 }), "1|2");
});

test("cache.clear 后重新编译", () => {
  const f1 = lt("{$d.a}", "myid");
  lt.cache.clear();
  const f2 = lt("{$d.a}", "myid");
  assert.notStrictEqual(f1, f2);
  assert.strictEqual(f2({ a: 9 }), "9");
});

test("无 id 时以模板字符串为键", () => {
  const tpl = "{$d.a}";
  assert.strictEqual(lt(tpl), lt(tpl));
});
