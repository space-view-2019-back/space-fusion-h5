/**
 * 项目代号生成。
 *
 * 后端目前按项目分类自行生成项目代号（ProjectCreateDTO 未开放该字段），
 * 规则尚未确定，前端先按 `XM-{年份}-{4 位流水}` 生成一份占位代号，
 * 规则确定后由后端返回值替换。
 */
let sequence = Date.now() % 10000

export const generateProjectNumber = (date: Date = new Date()): string => {
  sequence = (sequence + 1) % 10000
  return `XM-${date.getFullYear()}-${String(sequence).padStart(4, '0')}`
}
