const test = require("node:test");
const assert = require("node:assert");
const lt = require("../src/index.js");

test("if / else / elseif 分支", () => {
  assert.strictEqual(lt("{if $d.n>60}A{else}B{/if}")({ n: 30 }), "B");
  assert.strictEqual(lt("{if $d.n>60}A{else}B{/if}")({ n: 90 }), "A");
  assert.strictEqual(
    lt("{if $d.a==1}一{elseif $d.a==2}二{else}三{/if}")({ a: 2 }),
    "二"
  );
});

test("表达式求值", () => {
  assert.strictEqual(lt("{$d.k + 1}")({ k: 41 }), "42");
  assert.strictEqual(lt("{$d.a + $d.b}")({ a: 1, b: 2 }), "3");
});

test("null / undefined / 0 插值", () => {
  assert.strictEqual(lt("[{$d.a}][{$d.b}][{$d.c}]")({ a: null, b: undefined, c: 0 }), "[][][0]");
});

test("普通插值默认 HTML 转义", () => {
  const out = lt("<p>{$d.x}</p>")({ x: `<b>"&'x</b>` });
  assert.strictEqual(out, "<p>&#60;b&#62;&#34;&#38;&#39;x&#60;/b&#62;</p>");
});

test("|raw 出口原样输出", () => {
  const out = lt("<p>{$d.x|raw}</p>")({ x: "<b>x</b>" });
  assert.strictEqual(out, "<p><b>x</b></p>");
});

test("escape 指令行为保持不变", () => {
  const out = lt("{escape $d.x}")({ x: "<b>x</b>" });
  assert.strictEqual(out, "&#60;b&#62;x&#60;/b&#62;");
});

test("已存在的 HTML 实体不被二次转义", () => {
  const out = lt("{$d.x}")({ x: "&#123; &copy;" });
  assert.strictEqual(out, "&#123; &copy;");
});
