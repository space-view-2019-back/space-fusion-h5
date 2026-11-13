/**
 * 解析「对象」文本：
 * 1. 优先按标准 JSON：{"A":1} / [{"label":"张三","value":"1"}]
 * 2. 支持整段字符串粘贴：'[{"label":"张三","value":"1"}]' / "[{\"label\":\"张三\"}]"
 * 3. 再按 JS 字面量：{ A: 1 } / [{ label: "张三", value: "1" }]
 * 成功后可用 JSON.stringify 转成标准 JSON 字符串
 *
 * 根节点支持纯对象或数组（数组元素可为对象）
 */

const DANGEROUS_PATTERN =
  /\b(function|=>|import|export|require|eval|Function|window|globalThis|document|process|constructor)\b/

export type JsonRoot = Record<string, unknown> | unknown[]

export type ParseObjectResult =
  | { ok: true; data: JsonRoot }
  | { ok: false; message: string }

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isJsonRoot = (value: unknown): value is JsonRoot =>
  isPlainObject(value) || Array.isArray(value)

const EXAMPLE_HINT =
  '例如 { A: 1 } 或 [{"label":"张三","value":"1"}]'

/** 将引擎英文报错转为中文提示，避免直接展示 Unexpected token 等原文 */
export function toChineseParseError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error || '')
  const msg = raw.trim()

  if (!msg) return '对象格式不正确，请检查语法'

  if (/不支持的语法|无法转换|必须是对象|至少包含|请输入/.test(msg)) {
    return msg
  }

  if (/Unexpected end of (JSON )?input|Unexpected end of script/i.test(msg)) {
    return '对象不完整，请检查是否缺少结尾括号或引号'
  }
  if (/Unexpected token/i.test(msg)) {
    const token = msg.match(/Unexpected token\s+(.+?)(?:\s+in|\s+as|,|$)/i)?.[1]
    if (token) {
      return `对象格式不正确，存在意外符号 ${token.trim()}`
    }
    return '对象格式不正确，存在意外符号'
  }
  if (/Unexpected (string|number|identifier|boolean|null)/i.test(msg)) {
    return '对象格式不正确，字段或值的位置有误'
  }
  if (/Bad control character|control character/i.test(msg)) {
    return '对象中包含非法控制字符'
  }
  if (/Invalid (or unexpected )?token/i.test(msg)) {
    return '对象包含无效符号'
  }
  if (/Missing }|Expected '}'|expected '\}'/i.test(msg)) {
    return '缺少右花括号 }'
  }
  if (/Missing ]|Expected ']'|expected '\]'/i.test(msg)) {
    return '缺少右方括号 ]'
  }
  if (/Missing \)|\(/.test(msg) && /expected/i.test(msg)) {
    return '括号不匹配，请检查 () / {} / []'
  }
  if (/property name|Expected property name/i.test(msg)) {
    return '字段名格式不正确'
  }
  if (/after property value|after array element/i.test(msg)) {
    return '字段值后面的逗号或括号有误'
  }
  if (/double-quoted|single-quoted|Unterminated string/i.test(msg)) {
    return '字符串未正确闭合，请检查引号'
  }
  if (/is not (defined|a function|valid)/i.test(msg)) {
    return '对象中包含无法识别的变量或写法（中文等文本请加引号，如 "张三"）'
  }
  if (/JSON/i.test(msg)) {
    return '对象格式不正确，请检查逗号、冒号和括号'
  }

  // 兜底：不透出英文原文
  return '对象格式不正确，请检查逗号、冒号和括号'
}

const assertObjectResult = (parsed: unknown): ParseObjectResult => {
  if (!isJsonRoot(parsed)) {
    return {
      ok: false,
      message: `根节点必须是对象或数组，${EXAMPLE_HINT}`,
    }
  }
  if (Array.isArray(parsed)) {
    if (!parsed.length) {
      return { ok: false, message: '请至少包含一个元素' }
    }
  } else if (!Object.keys(parsed).length) {
    return { ok: false, message: '请至少包含一个字段' }
  }
  try {
    const normalized = JSON.parse(JSON.stringify(parsed))
    if (!isJsonRoot(normalized)) {
      return {
        ok: false,
        message: '对象无法转换为 JSON，请检查字段值类型',
      }
    }
    if (Array.isArray(normalized) && !normalized.length) {
      return { ok: false, message: '请至少包含一个元素' }
    }
    if (isPlainObject(normalized) && !Object.keys(normalized).length) {
      return { ok: false, message: '请至少包含一个字段' }
    }
    return { ok: true, data: normalized }
  } catch (error) {
    return {
      ok: false,
      message: toChineseParseError(error),
    }
  }
}

/** 用 JS 引擎解析对象/数组字面量，如 { A: 1 }、[{ label: "张三" }] */
const parseJsLiteral = (text: string): unknown => {
  if (DANGEROUS_PATTERN.test(text)) {
    throw new Error('对象内容包含不支持的语法')
  }
  // eslint-disable-next-line no-new-func
  return new Function(`"use strict"; return (${text})`)()
}

const isObjectOrArrayLiteral = (text: string) =>
  (text.startsWith('{') && text.endsWith('}')) ||
  (text.startsWith('[') && text.endsWith(']'))

/**
 * 去掉整段外层引号，支持粘贴成「字符串」的写法：
 * - '[{"label":"张三","value":"1"}]'
 * - "[{\"label\":\"张三\",\"value\":\"1\"}]"
 */
const unwrapOuterStringQuotes = (text: string): string => {
  if (text.length < 2) return text

  // 单引号包裹
  if (text.startsWith("'") && text.endsWith("'")) {
    const inner = text
      .slice(1, -1)
      .replace(/\\'/g, "'")
      .replace(/\\\\/g, '\\')
      .trim()
    if (isObjectOrArrayLiteral(inner)) return inner
  }

  // 双引号包裹的 JSON 字符串
  if (text.startsWith('"') && text.endsWith('"')) {
    try {
      const parsed = JSON.parse(text)
      if (typeof parsed === 'string') {
        const inner = parsed.trim()
        if (isObjectOrArrayLiteral(inner)) return inner
      }
    } catch {
      // ignore
    }
  }

  return text
}

export function parseFlexibleObject(text: string): ParseObjectResult {
  let trimmed = unwrapOuterStringQuotes(text.trim())
  if (!trimmed) {
    return { ok: false, message: `请输入对象或数组，${EXAMPLE_HINT}` }
  }

  // 1) 标准 JSON（对象或数组；若根是字符串则再解一层）
  try {
    let parsed: unknown = JSON.parse(trimmed)
    if (typeof parsed === 'string') {
      const inner = unwrapOuterStringQuotes(parsed.trim())
      if (isObjectOrArrayLiteral(inner)) {
        parsed = JSON.parse(inner)
      }
    }
    return assertObjectResult(parsed)
  } catch {
    // continue
  }

  // 2) JS 对象/数组字面量 → 再转 JSON
  if (!isObjectOrArrayLiteral(trimmed)) {
    return {
      ok: false,
      message: `请输入对象或数组，${EXAMPLE_HINT}`,
    }
  }

  try {
    return assertObjectResult(parseJsLiteral(trimmed))
  } catch (error) {
    return {
      ok: false,
      message: toChineseParseError(error),
    }
  }
}

/** 转为紧凑 JSON 字符串，失败返回 null */
export function toCompactJsonString(text: string): string | null {
  const result = parseFlexibleObject(text)
  if (!result.ok) return null
  return JSON.stringify(result.data)
}

/** 转为格式化 JSON 字符串，失败返回 null */
export function toPrettyJsonString(text: string): string | null {
  const result = parseFlexibleObject(text)
  if (!result.ok) return null
  return JSON.stringify(result.data, null, 2)
}
