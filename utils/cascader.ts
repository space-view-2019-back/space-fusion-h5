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

/**
 * 根据value,递归tree，获取label值
 */
export function getLabelByValue(
  options: CascadeOption[],
  value: number | string
): string | null {
  for (const option of options) {
    if (option.value === value) {
      return option.label
    }
    if (option.children && option.children.length > 0) {
      const result = getLabelByValue(option.children, value)
      if (result) {
        return result
      }
    }
  }
  return null
}

/**
 * 无限递归tree,参数是callback
 * 使用案例：
 */
export function recursiveTree(
  options: CascadeOption[],
  callback: (option: CascadeOption) => void,
  childrenKey: string = 'children'
) {
  for (const option of options) {
    callback(option)
    if (option[childrenKey] && option[childrenKey].length > 0) {
      recursiveTree(option[childrenKey], callback, childrenKey)
    }
  }
  return options
}

/**
 * 根据callback,递归tree，获取node
 */
export const findNodeFromTree = (
  tree: any[],
  callback: (node: any) => boolean
) => {
  const stack = [...tree]

  while (stack.length) {
    const node = stack.pop()
    if (callback(node)) {
      return node // 找到立即返回
    }
    if (node?.children?.length) {
      stack.push(...node.children) // 将子节点压入栈
    }
  }
  return null // 未找到
}

/**
 * 根据value数组,逐层递归tree，获取最后一层的node
 * @param tree 树形数据
 * @param value 值数组，如 ['1672942400983777280', '1972120860380700672']
 * @returns 最后一层匹配的节点对象，未找到返回null
 */
export const findNodeFromTreeByValue = (
  tree: any[],
  value: Array<number | string>
) => {
  if (!Array.isArray(value) || value.length === 0) {
    return null
  }

  let currentLevel = tree
  let currentNode: any = null

  // 逐层查找
  for (let i = 0; i < value.length; i++) {
    const targetValue = value[i]

    // 在当前层级查找匹配的节点
    const foundNode = currentLevel.find((node) => node.value === targetValue)

    if (!foundNode) {
      return null // 未找到匹配节点
    }

    currentNode = foundNode

    // 如果不是最后一层，且有children，则进入下一层
    if (i < value.length - 1) {
      if (foundNode.children && foundNode.children.length > 0) {
        currentLevel = foundNode.children
      } else {
        return null // 还有下一层但当前节点没有children
      }
    }
  }

  return currentNode
}
