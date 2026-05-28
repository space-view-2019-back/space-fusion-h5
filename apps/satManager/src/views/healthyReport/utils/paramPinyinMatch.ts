import PinyinMatch from 'pinyin-match'

/** 参数代号/名称搜索：子串 + 拼音首字母/全拼（pinyin-match） */
export function matchesParamSearchKeyword(
  text: string,
  keyword: string
): boolean {
  const kw = keyword.trim()
  if (!kw) return true
  if (text.toLowerCase().includes(kw.toLowerCase())) return true
  return Boolean(PinyinMatch.match(text, kw))
}
