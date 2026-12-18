/**
 * 部门-用户树（userStore.userList）里按用户反查所属部门。
 * 树的叶子节点是用户，用户的父节点即所属部门。
 */
export const findUserDeptNode = (
  nodes: any[] | undefined,
  userId: string | number | null | undefined
): any | null => {
  if (userId === null || userId === undefined || userId === '') return null

  const walk = (list: any[], parent: any | null): any | null => {
    for (const node of list ?? []) {
      if (String(node?.value) === String(userId)) return parent
      const hit = walk(node?.children ?? [], node)
      if (hit) return hit
    }
    return null
  }

  return walk(nodes ?? [], null)
}
