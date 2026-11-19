import {
  ConfigTypeEnum,
  getBudgetConfigListApi,
  removeBudgetConfigApi,
  saveBudgetConfigApi,
  SaveBudgetConfigDTO,
  sortSwapBudgetConfigApi,
} from '@bizOps/api/budgetConfig'

import { computed, nextTick, ref, type Ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

export type OutlineNode = {
  id: string | number | null
  _key: string
  name: string
  configType: ConfigTypeEnum
  level: number
  parentId: string | number | null
  children: OutlineNode[]
  collapsed: boolean
  /** 科目编码，模板内唯一 */
  code?: string
  /** 1=允许动态明细 */
  allowDetail?: number
  /** 导入匹配别名，| 分隔 */
  matchAlias?: string
  /** 本地有未提交变更，点统一「保存」后写入 */
  dirty?: boolean
  removeLoading?: boolean
}

const isTempId = (id: unknown) => {
  if (id === null || id === undefined || id === '') return true
  const s = String(id)
  return s.includes('row') || s.includes('_temp') || s.startsWith('temp-')
}

const genKey = () => `temp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const cloneTree = (nodes: any[], parentId: string | number | null = null): OutlineNode[] => {
  return (nodes || []).map((item) => {
    const id = item.id ?? null
    const node: OutlineNode = {
      id,
      _key: id != null && !isTempId(id) ? String(id) : genKey(),
      name: item.name || '',
      configType: item.configType ?? ConfigTypeEnum.NORMAL,
      level: item.level || 1,
      parentId: parentId,
      children: [],
      collapsed: false,
      code: item.code || '',
      allowDetail: item.allowDetail ?? 0,
      matchAlias: item.matchAlias || '',
      dirty: false,
    }
    node.children = Array.isArray(item.children)
      ? cloneTree(item.children, id)
      : []
    return node
  })
}

const walk = (
  nodes: OutlineNode[],
  fn: (node: OutlineNode, parent: OutlineNode | null, index: number, siblings: OutlineNode[]) => boolean | void
): boolean => {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    if (fn(node, null, i, nodes) === true) return true
    const visit = (
      list: OutlineNode[],
      parent: OutlineNode
    ): boolean => {
      for (let j = 0; j < list.length; j++) {
        const child = list[j]
        if (fn(child, parent, j, list) === true) return true
        if (child.children.length && visit(child.children, child)) return true
      }
      return false
    }
    if (node.children.length && visit(node.children, node)) return true
  }
  return false
}

const findContext = (roots: OutlineNode[], key: string) => {
  let found:
    | {
        node: OutlineNode
        parent: OutlineNode | null
        index: number
        siblings: OutlineNode[]
      }
    | null = null

  walk(roots, (node, parent, index, siblings) => {
    if (node._key === key) {
      found = { node, parent, index, siblings }
      return true
    }
  })
  return found
}

const filterTree = (nodes: OutlineNode[], keyword: string): OutlineNode[] => {
  const kw = keyword.trim().toLowerCase()
  if (!kw) return nodes

  const loop = (list: OutlineNode[]): OutlineNode[] => {
    const out: OutlineNode[] = []
    list.forEach((node) => {
      const children = loop(node.children || [])
      const hit = String(node.name || '')
        .toLowerCase()
        .includes(kw)
      if (hit || children.length) {
        out.push({
          ...node,
          collapsed: false,
          children,
        })
      }
    })
    return out
  }
  return loop(nodes)
}

const flattenVisible = (nodes: OutlineNode[]): OutlineNode[] => {
  const out: OutlineNode[] = []
  const loop = (list: OutlineNode[]) => {
    list.forEach((node) => {
      out.push(node)
      if (!node.collapsed && node.children.length) loop(node.children)
    })
  }
  loop(nodes)
  return out
}

export const useSubjectOutline = (
  budgetTemplateId: Ref<number | string | null | undefined>,
  searchText: Ref<string>
) => {
  const loading = ref(false)
  const savingAll = ref(false)
  const roots = ref<OutlineNode[]>([])
  const focusKey = ref<string | null>(null)
  const savingKey = ref<string | null>(null)

  const displayRoots = computed(() => filterTree(roots.value, searchText.value))
  const flatNodes = computed(() => flattenVisible(displayRoots.value))

  /** 待保存节点数（含新建、改动） */
  const dirtyCount = computed(() => {
    let count = 0
    const loop = (list: OutlineNode[]) => {
      list.forEach((n) => {
        if (n.dirty || isTempId(n.id)) count += 1
        if (n.children.length) loop(n.children)
      })
    }
    loop(roots.value)
    return count
  })

  const hasDirty = computed(() => dirtyCount.value > 0)

  const getTemplateId = () => budgetTemplateId.value

  const focusNode = async (key: string) => {
    focusKey.value = key
    await nextTick()
    const el = document.querySelector(
      `.outline-block[data-outline-key="${CSS.escape(key)}"] input.outline-row__input`
    ) as HTMLInputElement | null
    el?.focus()
    el?.select()
  }

  const getList = async () => {
    const templateId = getTemplateId()
    if (templateId === undefined || templateId === null || templateId === '') {
      roots.value = []
      return
    }
    loading.value = true
    try {
      const res = await getBudgetConfigListApi({ budgetTemplateId: templateId })
      roots.value = cloneTree(res.info || [], null)
    } catch (error) {
      console.error('获取科目树失败:', error)
      roots.value = []
    } finally {
      loading.value = false
    }
  }

  watch(
    () => budgetTemplateId.value,
    () => {
      focusKey.value = null
      getList()
    },
    { immediate: true }
  )

  const createNode = (partial: Partial<OutlineNode>): OutlineNode => {
    const key = genKey()
    return {
      id: null,
      _key: key,
      name: '',
      configType: ConfigTypeEnum.NORMAL,
      level: 1,
      parentId: null,
      children: [],
      collapsed: false,
      code: '',
      allowDetail: 0,
      matchAlias: '',
      dirty: true,
      ...partial,
      _key: partial._key || key,
      dirty: partial.dirty !== undefined ? partial.dirty : true,
    }
  }

  const markDirty = (node: OutlineNode) => {
    node.dirty = true
    roots.value = [...roots.value]
  }

  /**
   * 持久化单个节点。
   * skipReload：批量保存时不中途重载，避免冲掉其它本地改动。
   */
  const persist = async (
    node: OutlineNode,
    options?: { silent?: boolean; skipReload?: boolean }
  ) => {
    const templateId = getTemplateId()
    if (templateId === undefined || templateId === null || templateId === '') {
      ElMessage.warning('请先选择预算模板')
      return false
    }
    const name = (node.name || '').trim()
    if (!name || name.length < 2 || name.length > 20) {
      if (!options?.silent) ElMessage.error(`「${name || '未命名'}」科目名称长度为 2-20`)
      return false
    }

    savingKey.value = node._key
    try {
      const data: SaveBudgetConfigDTO = {
        name,
        level: node.level || 1,
        budgetTemplateId: templateId,
        configType: node.configType ?? ConfigTypeEnum.NORMAL,
        code: (node.code || '').trim() || undefined,
        allowDetail: node.allowDetail ? 1 : 0,
        matchAlias: (node.matchAlias || '').trim() || undefined,
      }
      if (node.parentId != null && !isTempId(node.parentId)) {
        data.parentId = String(node.parentId)
      }
      if (node.id != null && !isTempId(node.id)) {
        data.id = String(node.id)
      }

      const res: any = await saveBudgetConfigApi(data)
      if (!res?.status) return false

      // 新建成功：回填真实 id，并同步子节点 parentId（保持 _key 稳定）
      if (isTempId(node.id)) {
        const newId =
          res.info !== undefined && res.info !== null && res.info !== ''
            ? res.info
            : null
        if (newId != null) {
          node.id = newId
          node.children.forEach((child) => {
            child.parentId = newId
          })
        }
      }
      node.dirty = false

      if (!options?.skipReload) {
        const keepKey = node._key
        await getList()
        await focusNode(keepKey)
      }
      return true
    } catch (error) {
      console.error('保存科目失败:', error)
      return false
    } finally {
      savingKey.value = null
    }
  }

  /** 按父→子顺序收集待保存节点 */
  const collectSaveQueue = (list: OutlineNode[]): OutlineNode[] => {
    const out: OutlineNode[] = []
    const loop = (nodes: OutlineNode[]) => {
      nodes.forEach((n) => {
        if (n.dirty || isTempId(n.id)) out.push(n)
        if (n.children.length) loop(n.children)
      })
    }
    loop(list)
    return out
  }

  /** 统一保存：一次提交当前模板下全部本地变更 */
  const saveAll = async () => {
    if (savingAll.value) return false
    const queue = collectSaveQueue(roots.value)
    if (!queue.length) {
      ElMessage.info('没有需要保存的变更')
      return true
    }

    // 校验：名称合法
    for (const node of queue) {
      const name = (node.name || '').trim()
      if (!name || name.length < 2 || name.length > 20) {
        ElMessage.error(
          `请完善科目名称（2-20 字）后再保存：当前「${name || '未命名'}」无效`
        )
        await focusNode(node._key)
        return false
      }
    }

    savingAll.value = true
    try {
      for (const node of queue) {
        // 保存前按树结构同步 parentId / level
        const ctx = findContext(roots.value, node._key)
        if (ctx?.parent) {
          if (isTempId(ctx.parent.id)) {
            ElMessage.error(`请先保存上级「${ctx.parent.name || '未命名'}」`)
            await focusNode(ctx.parent._key)
            return false
          }
          node.parentId = ctx.parent.id
          node.level = (ctx.parent.level || 1) + 1
        } else {
          node.parentId = null
          node.level = 1
        }

        const ok = await persist(node, { skipReload: true })
        if (!ok) {
          ElMessage.error('保存中断，请检查后重试')
          return false
        }
      }
      ElMessage.success('保存成功')
      await getList()
      return true
    } catch (error) {
      console.error('批量保存失败:', error)
      ElMessage.error('保存失败')
      return false
    } finally {
      savingAll.value = false
    }
  }

  const addRoot = async () => {
    const node = createNode({ level: 1, parentId: null })
    roots.value = [...roots.value, node]
    await focusNode(node._key)
  }

  const addSiblingAfter = async (key: string) => {
    const ctx = findContext(roots.value, key)
    if (!ctx) return
    // 仅本地改名，统一点「保存」再提交
    if ((ctx.node.name || '').trim()) {
      markDirty(ctx.node)
    }
    const newborn = createNode({
      level: ctx.node.level,
      parentId: ctx.node.parentId,
    })
    ctx.siblings.splice(ctx.index + 1, 0, newborn)
    roots.value = [...roots.value]
    await focusNode(newborn._key)
  }

  const addChild = async (_key: string) => {
    ElMessage.warning('模板只维护一级科目，二级明细请在预算填报页添加')
  }

  const indent = async (_key: string) => {
    ElMessage.warning('模板只维护一级科目，不支持缩进为下级')
  }

  const outdent = async (_key: string) => {
    // 一级科目无需升格
  }

  const commitSiblingOrder = async (
    node: OutlineNode,
    siblings: OutlineNode[],
    newIndex: number
  ) => {
    if (isTempId(node.id)) {
      await focusNode(node._key)
      return
    }
    const afterIndex = newIndex - 1
    const topId =
      afterIndex >= 0 &&
      siblings[afterIndex]?.id != null &&
      !isTempId(siblings[afterIndex].id)
        ? String(siblings[afterIndex].id)
        : undefined
    try {
      const res = await sortSwapBudgetConfigApi(String(node.id), topId)
      if (!res.status) {
        ElMessage.warning('排序失败')
        await getList()
      }
    } catch {
      ElMessage.warning('排序失败')
      await getList()
    }
    await focusNode(node._key)
  }

  const moveAmongSiblings = async (key: string, direction: -1 | 1) => {
    const ctx = findContext(roots.value, key)
    if (!ctx) return
    const { node, siblings, index } = ctx
    const target = index + direction
    if (target < 0 || target >= siblings.length) return
    const [item] = siblings.splice(index, 1)
    siblings.splice(target, 0, item)
    roots.value = [...roots.value]
    await commitSiblingOrder(item, siblings, target)
  }

  /** 拖拽落点：把节点移到同级 newIndex */
  const reorderSiblingToIndex = async (key: string, newIndex: number) => {
    const ctx = findContext(roots.value, key)
    if (!ctx) return
    const { node, siblings, index } = ctx
    if (newIndex < 0 || newIndex >= siblings.length || newIndex === index) return
    const [item] = siblings.splice(index, 1)
    siblings.splice(newIndex, 0, item)
    roots.value = [...roots.value]
    await commitSiblingOrder(item, siblings, newIndex)
  }

  const removeNode = async (key: string) => {
    const ctx = findContext(roots.value, key)
    if (!ctx) return
    const { node, siblings, index } = ctx
    if (node.children.length) {
      ElMessage.warning('请先删除子科目')
      return
    }

    const focusFallback =
      siblings[index - 1]?._key ||
      siblings[index + 1]?._key ||
      ctx.parent?._key ||
      null

    if (isTempId(node.id)) {
      siblings.splice(index, 1)
      roots.value = [...roots.value]
      if (focusFallback) await focusNode(focusFallback)
      return
    }

    node.removeLoading = true
    try {
      const res = await removeBudgetConfigApi(String(node.id))
      if (res.status) {
        ElMessage.success('删除成功')
        await getList()
        if (focusFallback) {
          // 重载后 key 变了，尽量按原 fallback id 找
          await focusNode(focusFallback)
        }
      }
    } catch (error) {
      console.error('删除失败:', error)
    }
  }

  const toggleCollapse = (key: string) => {
    const ctx = findContext(roots.value, key)
    if (!ctx || !ctx.node.children.length) return
    ctx.node.collapsed = !ctx.node.collapsed
    roots.value = [...roots.value]
  }

  const changeType = async (key: string, type: ConfigTypeEnum) => {
    const ctx = findContext(roots.value, key)
    if (!ctx) return
    ctx.node.configType = type
    markDirty(ctx.node)
  }

  const navigate = async (key: string, direction: -1 | 1) => {
    const list = flatNodes.value
    const idx = list.findIndex((n) => n._key === key)
    if (idx < 0) return
    const next = list[idx + direction]
    if (next) await focusNode(next._key)
  }

  const saveName = async (key: string, name: string) => {
    const ctx = findContext(roots.value, key)
    if (!ctx) return
    if (ctx.node.name === name) return
    ctx.node.name = name
    markDirty(ctx.node)
  }

  /** 更新编码/允许明细/别名（本地，统一保存时提交） */
  const saveExtra = async (
    key: string,
    patch: Partial<Pick<OutlineNode, 'code' | 'allowDetail' | 'matchAlias'>>
  ) => {
    const ctx = findContext(roots.value, key)
    if (!ctx) return
    Object.assign(ctx.node, patch)
    markDirty(ctx.node)
  }

  return {
    loading,
    savingAll,
    hasDirty,
    dirtyCount,
    roots,
    displayRoots,
    flatNodes,
    focusKey,
    savingKey,
    getList,
    focusNode,
    addRoot,
    addSiblingAfter,
    addChild,
    indent,
    outdent,
    moveAmongSiblings,
    reorderSiblingToIndex,
    removeNode,
    toggleCollapse,
    changeType,
    navigate,
    saveName,
    saveExtra,
    saveAll,
    persist,
  }
}
