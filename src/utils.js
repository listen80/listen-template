/**
 * 将传入的值转换为字符串类型。
 * 如果传入的值为 undefined 或 null，则返回空字符串。
 * 否则，将该值转换为字符串并返回。
 * @param {*} value - 需要转换为字符串的值
 * @returns {string} - 转换后的字符串
 */
function toString (value) {
  // 检查值是否为 undefined 或 null
  if (value === undefined || value === null) {
    // 如果是，则将值设置为空字符串
    value = ''
  } else {
    // 否则，通过拼接空字符串将值转换为字符串
    value += ''
  }
  return value
}

/**
 * 用于转义 HTML 特殊字符的映射对象。
 * 键为需要转义的特殊字符，值为对应的 HTML 实体编码。
 */
const map = {
  '<': '&#60;',
  '>': '&#62;',
  '"': '&#34;',
  "'": '&#39;',
  '&': '&#38;',
}

/**
 * 对传入的值进行 HTML 特殊字符转义。
 * 首先将传入的值转换为字符串，然后替换其中的特殊字符为对应的 HTML 实体编码。
 * @param {*} value - 需要进行转义的值
 * @returns {string} - 转义后的字符串
 */
function escape (value) {
  // 先将值转换为字符串，然后替换特殊字符
  return toString(value).replace(/&(?![\w#]+;)|[<>"']/g, function (s) {
    // 根据映射对象返回对应的 HTML 实体编码
    return map[s]
  })
}

/**
 * 检查一个对象是否类似数组。
 * 类似数组的对象需要满足非 null 且具有一个数值类型的 length 属性。
 * @param {*} obj - 需要检查的对象
 * @returns {boolean} - 如果对象类似数组则返回 true，否则返回 false
 */
function ArrayLike (obj) {
  // 检查对象是否存在且 length 属性是否为数值类型
  return obj && typeof obj.length === 'number'
}

/**
 * 遍历数组、类数组、Map、Set 或普通对象，并对每个元素执行回调函数。
 * 回调签名统一为 callback(value, key, index)：
 *  - 数组/类数组：value=元素，key=下标，index=序号
 *  - Map：value=值，key=键，index=序号
 *  - Set：value=元素，key=下标，index=序号
 *  - 普通对象：value=属性值，key=属性名，index=序号
 * 字符串、函数、null/undefined 不做枚举。
 * @param {Array|Object|Map|Set} data - 需要遍历的数据
 * @param {Function} callback - 对每个元素执行的回调函数
 */
function forEach (data, callback) {
  // 空值直接返回
  if (data == null) return
  // 字符串、函数不做枚举
  if (typeof data === 'string' || typeof data === 'function') return

  let index = 0

  // Map：取键值对
  if (typeof Map !== 'undefined' && data instanceof Map) {
    data.forEach(function (value, key) {
      callback.call(data, value, key, index++)
    })
    return
  }

  // Set：键与值相同
  if (typeof Set !== 'undefined' && data instanceof Set) {
    data.forEach(function (value) {
      callback.call(data, value, index, index++)
    })
    return
  }

  // 类数组（数组、arguments、NodeList 等）
  if (ArrayLike(data)) {
    for (let i = 0, len = data.length; i < len; i++) {
      callback.call(data, data[i], i, index++)
    }
    return
  }

  // 普通对象（规避直接访问对象原型方法）
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      callback.call(data, data[key], key, index++)
    }
  }
}

/**
 * 导出工具函数模块。
 * 包含 toString、forEach 和 escape 三个工具函数。
 */
module.exports = {
  toString,
  forEach,
  escape,
}
