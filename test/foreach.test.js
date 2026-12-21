const test = require('node:test')
const assert = require('node:assert')
const lt = require('../src/index.js')

test('数组遍历：value / key / index', () => {
  const out = lt('{for $d v k i}({i}:{k}:{v}){/for}')(['a', 'b'])
  assert.strictEqual(out, '(0:0:a)(1:1:b)')
})

test('对象遍历：value / key / index', () => {
  const out = lt('{for $d v k i}({i}:{k}:{v}){/for}')({ a: 1, b: 2 })
  assert.strictEqual(out, '(0:a:1)(1:b:2)')
})

test('Map 遍历取键值对', () => {
  const map = new Map([['x', 10], ['y', 20]])
  const out = lt('{for $d v k i}({i}:{k}={v}){/for}')(map)
  assert.strictEqual(out, '(0:x=10)(1:y=20)')
})

test('Set 遍历取元素', () => {
  const set = new Set(['a', 'b'])
  const out = lt('{for $d v k i}({i}:{k}:{v}){/for}')(set)
  assert.strictEqual(out, '(0:0:a)(1:1:b)')
})

test('字符串不被逐字符枚举', () => {
  assert.strictEqual(lt('{for $d v k}({v}){/for}')('abc'), '')
})

test('函数不被枚举', () => {
  assert.strictEqual(lt('{for $d v k}({v}){/for}')(function () {}), '')
})

test('null / undefined 不报错', () => {
  assert.strictEqual(lt('{for $d v k}({v}){/for}')(null), '')
  assert.strictEqual(lt('{for $d v k}({v}){/for}')(undefined), '')
})

test('稀疏数组按长度遍历，空位为 undefined', () => {
  // eslint-disable-next-line no-sparse-arrays
  const out = lt('{for $d v k i}({i}:{v}){/for}')([1, , 3])
  assert.strictEqual(out, '(0:1)(1:)(2:3)')
})
