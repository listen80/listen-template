const test = require("node:test");
const assert = require("node:assert");
const lt = require("../src/index.js");

test("转义花括号输出字面量", () => {
  assert.strictEqual(lt("a \\{ 文本 \\} b")({}), "a { 文本 } b");
});

test("字面花括号与指令混用", () => {
  const tpl = "const cfg = \\{ name: {$d.name} \\};";
  assert.strictEqual(lt(tpl)({ name: "lt" }), "const cfg = { name: lt };");
});

test("成对转义括号在文本段保留", () => {
  assert.strictEqual(lt("\\{\\}")({}), "{}");
});
