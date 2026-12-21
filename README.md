# listen-template

一个简单、轻量、快速的 JavaScript 模板引擎，浏览器与 Node / SSR 均可运行。

## 特性

1. **简单** 自定义指令语法，易懂易写
2. **极速** 编译为原生渲染函数，无运行时作用域解析
3. **小巧** UMD 产物约 2.9 KB（未 gzip）
4. **安全** 插值默认 HTML 转义，防止 XSS
5. **多环境** 同时提供 UMD / CommonJS / ES Module 产物

## 指令一览

| 指令 | 写法 | 说明 |
|---|---|---|
| 条件 | `{if 表达式}` … `{else if 表达式}` / `{elif}` / `{else}` … `{/if}` | 分支判断 |
| 循环 | `{for 集合 值变量 键变量 序号变量}` … `{/for}` | 遍历数组、类数组、对象、Map、Set |
| 求值 | `{eval JS 语句}` | 在模板作用域内执行 JS 语句 |
| 转义 | `{escape 表达式}` | 对输出做 HTML 实体编码 |
| 引入 | `{include '模板ID' 数据}` | 引入其他已编译模板 |
| 插值 | `{$d.x}`、`{$k + 1}` | 输出表达式结果，默认转义 |
| 原样输出 | `{$d.x|raw}` | 跳过转义，输出原始 HTML |
| 注释之外的文本 | `\{` `\}` | 转义书写字面花括号 |

### for 循环变量

`{for}` 后依次为：**集合、值变量、键变量、序号变量**，均可省略，默认值为 `$d`、`$v`、`$k`（序号不设默认名）。

```html
{for $d list item index}
  <li>{index + 1}. {item}（键：{list}）</li>
{/for}
```

支持的遍历类型：

| 类型 | 行为 |
|---|---|
| 数组 / 类数组（`arguments`、`NodeList` 等） | 按下标遍历，回调 `(value, index, index)` |
| 普通对象 | 遍历自有可枚举属性，回调 `(value, key, index)` |
| `Map` | 取键值对，回调 `(value, key, index)` |
| `Set` | 取元素，回调 `(value, index, index)` |
| 字符串 / 函数 / `null` / `undefined` | 不枚举，直接跳过 |

## 安装

### 浏览器

引入 UMD 产物，全局挂载 `lt`：

```html
<script type="text/javascript" src="https://listen80.github.io/listen-template/dist/lt.min.js"></script>
```

### Node / 打包工具

```js
// CommonJS
const lt = require('lt')

// ES Module
import lt from 'lt'
```

产物入口映射（见 `package.json`）：

| 条件 | 文件 | 格式 |
|---|---|---|
| `browser` | `dist/lt.min.js` | UMD |
| `require` | `dist/lt.cjs.js` | CommonJS |
| `import` | `dist/lt.esm.mjs` | ES Module |

## 快速开始

### 模板

```html
<script id="tpl" type="text/html">
  <div>
    {if $d.name}
      <ul>
        {for $d.city}
          <li>{$k + 1} : {$v}</li>
        {/for}
      </ul>
    {/if}
  </div>
</script>
```

### 数据

```js
const data = {
  name: '北京市',
  city: ['东城区', '西城区', '海淀区']
}
```

### 渲染

浏览器下可直接用元素 ID 作为模板：

```js
var html = lt('tpl')(data)
document.getElementById('result').innerHTML = html
```

也可以直接传入模板字符串（Node / SSR 同样适用）：

```js
var mytpl = `
  <div>{if $d.name}<p>{$d.name}</p>{/if}</div>
`
var html = lt(mytpl)(data)
```

## 插值与转义

普通插值默认对 `< > " ' &` 做 HTML 实体编码，防止 XSS：

```html
{$d.content}
<!-- 输入 <b>x</b> → 输出 &#60;b&#62;x&#60;/b&#62; -->
```

需要原样输出 HTML 时，尾部加 `|raw`：

```html
{$d.content|raw} <!-- 原样输出，不转义 -->
```

也可以使用 `escape` 指令显式转义：

```html
{escape $d.content}
```

已存在的 HTML 实体（如 `&#123;`、`&copy;`）不会被二次转义。

## 字面花括号

模板文本中的 `{` `}` 用反斜杠转义，避免被识别为指令：

```html
const cfg = \{ name: {$d.name} \};
```

## API

### `lt(tpl, id)`

| 参数 | 类型 | 说明 |
|---|---|---|
| `tpl` | `string` | 模板字符串，或浏览器中模板元素的 ID |
| `id` | `string`（可选） | 缓存键；不传时以模板字符串 / 元素 ID 为键 |

返回渲染函数：`render(data)` → 渲染结果字符串。渲染执行异常时捕获并打印到控制台、返回空字符串；模板编译错误会直接抛出并打印生成的代码。

### 缓存

```js
lt.cache.clear() // 清空所有已编译模板的缓存
```

### 挂载工具

| 挂载 | 说明 |
|---|---|
| `lt.$e` | HTML 转义函数 |
| `lt.$f` | 遍历函数（数组 / 类数组 / 对象 / Map / Set） |
| `lt.$s` | 值转字符串函数（`null` / `undefined` 输出空串） |

## 开发

```bash
npm install

npm test      # 运行 node:test 单元测试
npm run build # 构建 UMD / CJS / ESM 三份产物到 dist/
npm start     # 开发模式，监听源码并启动本地服务
npm run lint  # ESLint 检查
```

## 示例

- [if 指令](https://listen80.github.io/listen-template/examples/if.html)
- [for 指令](https://listen80.github.io/listen-template/examples/for.html)
- [include 指令](https://listen80.github.io/listen-template/examples/include.html)
- [eval 指令](https://listen80.github.io/listen-template/examples/eval.html)
- [escape 指令（XSS）](https://listen80.github.io/listen-template/examples/escape.html)
- [性能测试](https://listen80.github.io/listen-template/examples/speed_test/)
- [树形结构 JSON](https://listen80.github.io/listen-template/examples/json/)

## 原理

模板编译分为三步：

1. **分词**：扫描模板字符串，区分 HTML 文本段与指令段；`\{` `\}` 作为字面花括号保护。
2. **指令映射**：将指令关键字（`if`、`for`、`escape` 等）映射为对应的 JavaScript 代码；普通插值默认包裹转义函数，`|raw` 时包裹原样输出函数。
3. **代码生成**：把文本段与生成的 JS 代码拼接成函数体，通过 `new Function` 编译为渲染函数；数据传入后拼接输出 HTML 字符串。

## License

MIT
