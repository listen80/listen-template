/**
 * 将输入的代码字符串包装成 $o += code; 的形式
 * @param {string} code - 需要处理的代码字符串
 * @returns {string} - 包装后的代码字符串
 */
function echo(code) {
  return "$o+=" + code + ";";
}

/**
 * 处理 HTML 代码，将特殊字符转义后包装成 $o += 'code'; 的形式
 * @param {string} code - 需要处理的 HTML 代码字符串
 * @returns {string} - 处理后的代码字符串，如果输入为空则返回原输入
 */
function for_html(code) {
  if (code) {
    // 对代码中的单引号、反斜杠、回车和换行符进行转义
    return echo(
      "'" +
      code
        .replace(/('|\\)/g, "\\$1")
        .replace(/\r/g, "\\r")
        .replace(/\n/g, "\\n") +
      "'"
    );
  } else {
    return code;
  }
}

/**
 * 将模板源码切分为 HTML 文本段与指令段。
 * 反斜杠转义的 \{ \} 视为字面花括号，不参与指令分段。
 * @param {string} source - 模板源代码
 * @returns {Array<{js: boolean, text: string}>}
 */
function splitSegments(source) {
  var segs = [];
  var buf = "";
  var inJs = false;
  for (var i = 0; i < source.length; i++) {
    var ch = source[i];
    // 转义花括号：去掉反斜杠，保留字面括号字符
    if (ch === "\\" && (source[i + 1] === "{" || source[i + 1] === "}")) {
      buf += source[i + 1];
      i++;
      continue;
    }
    if (ch === "{" || ch === "}") {
      segs.push({ js: inJs, text: buf });
      buf = "";
      inJs = !inJs;
      continue;
    }
    buf += ch;
  }
  segs.push({ js: inJs, text: buf });
  return segs;
}

/**
 * 根据输入的代码关键字，将自定义语法转换为 JavaScript 代码
 * @param {string} code - 需要处理的自定义语法代码字符串
 * @returns {string} - 转换后的 JavaScript 代码字符串
 */
function for_js(code) {
  // 去除代码首尾的空白字符，并按空白字符分割成数组
  var split = code.replace(/^\s+|\s+$/, "").split(/\s+/);
  // 取出数组的第一个元素作为关键字
  var key = split.shift();
  switch (key) {
    case "if":
      // 转换 if 语句
      code = "if(" + split.join(" ") + "){";
      break;

    case "else":
      // 转换 else 语句
      code = "}else{";
      break;

    case "elif":
    case "elseif":
      // 转换 elseif 语句
      code = "}else if(" + split.join(" ") + "){";
      break;

    case "/if":
      // 结束 if 语句块
      code = "};";
      break;

    case "for":
      // 确保循环变量有默认值：集合、值、键、序号
      split[0] = split[0] || "$d";
      split[1] = split[1] || "$v";
      split[2] = split[2] || "$k";
      // 转换 for 循环语句
      code = "$f(" + split.shift() + ",function(" + split.join() + "){";
      break;

    case "/for":
      // 结束 for 循环语句块
      code = "});";
      break;

    case "eval":
      // 直接执行代码
      code = split.join(' ') + ";";
      break;

    case "escape":
      // 对代码进行转义处理并追加到 $o
      code = echo("$e(" + split.join(" ") + ")");
      break;

    case "include":
      // 包含其他模板并追加到 $o
      code = echo("$t(" + split[0] + ")(" + split[1] + ")");
      break;

    default: {
      // 普通插值：默认 HTML 转义；尾部 |raw 表示原样输出
      var expr = code.replace(/\|\s*raw\s*$/, "").replace(/^\s+|\s+$/g, "");
      var isRaw = /\|\s*raw\s*$/.test(code);
      code = isRaw ? echo("$s(" + expr + ")") : echo("$e(" + expr + ")");
      break;
    }
  }
  return code;
}

/**
 * 将输入的模板源代码编译成一个 JavaScript 函数
 * @param {string} source - 需要编译的模板源代码
 * @returns {Function} - 编译后的 JavaScript 函数，接收一个数据对象作为参数
 */
function compile(source) {
  // 初始化代码字符串，定义一些变量和初始值
  var code = "'use strict';var $t=this,$e=$t.$e,$f=$t.$f,$s=$t.$s,$o='';";
  var segments = splitSegments(source);
  for (var i = 0, len = segments.length; i < len; i++) {
    // js 段走指令编译，其余段按 HTML 文本处理
    code += segments[i].js ? for_js(segments[i].text) : for_html(segments[i].text);
  }
  // 添加返回语句
  code += "return $o;";
  try {
    // 动态创建一个函数并返回
    return new Function("$d", code);
  } catch (e) {
    // 捕获编译错误并输出错误信息和生成的代码
    console.error("Compile error: " + e.message);
    console.error(code);
    throw e;
  }
}

module.exports = { compile };
