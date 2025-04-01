interface CascadeOption {
  value: number | string
  label: string
  children?: CascadeOption[]
  [key: string]: any
}

/**
 * 根据叶子节点的值查找完整的级联路径
 * @param options 级联选择器的选项数据
 * @param targetValues 后端返回的叶子节点值（单个值或数组）
 * @returns 单个值时返回一维数组，多个值时返回二维数组
 * eg:
 * targetValues为string，则返回string[]
 * targetValues为string[]，则返回string[][]
 */
export function findCascadePaths(
  options: CascadeOption[],
  targetValues: number | string | number[] | string[]
): number[] | number[][] | string[] | string[][] {
  // 判断是否为单个值
  const isSingleValue = !Array.isArray(targetValues)

  // 将单个值转换为数组统一处理
  const values = Array.isArray(targetValues) ? targetValues : [targetValues]
  const result: number[][] | string[][] = []

  // 对每个目标值查找路径
  values.forEach((targetValue) => {
    const path: number[] | string[] = []
    findPath(options, targetValue, path, result)
  })

  // 单个值的情况返回一维数组，多个值返回二维数组
  return isSingleValue && result.length > 0 ? result[0] : result
}

/**
 * 递归查找路径的辅助函数
 * @param options 当前层级的选项
 * @param targetValue 目标值
 * @param currentPath 当前路径
 * @param result 结果数组
 * @returns 是否找到路径
 */
function findPath(
  options: CascadeOption[],
  targetValue: number | string,
  currentPath: (number | string)[],
  result: (number | string)[][]
): boolean {
  for (const option of options) {
    // 复制当前路径并添加当前节点值
    const newPath = [...currentPath, option.value]

    // 如果当前节点值等于目标值，将路径添加到结果中
    if (option.value === targetValue) {
      result.push(newPath)
      return true
    }

    // 如果有子节点，递归查找
    if (option.children && option.children.length > 0) {
      if (findPath(option.children, targetValue, newPath, result)) {
        return true
      }
    }
  }

  return false
}
