import {
  BUDGET_CONFIG_MAX_LEVEL,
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

const updateLevels = (node: OutlineNode, level: number) => {
  node.level = level
  node.children.forEach((child) => updateLevels(child, level + 1))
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
  const roots = ref<OutlineNode[]>([])
  const focusKey = ref<string | null>(null)
  const savingKey = ref<string | null>(null)

  const displayRoots = computed(() => filterTree(roots.value, searchText.value))
  const flatNodes = computed(() => flattenVisible(displayRoots.value))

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
      ...partial,
      _key: partial._key || key,
    }
  }

  const persist = async (node: OutlineNode, options?: { silent?: boolean }) => {
    const templateId = getTemplateId()
    if (templateId === undefined || templateId === null || templateId === '') {
      ElMessage.warning('请先选择预算模板')
      return false
    }
    const name = (node.name || '').trim()
    if (!name || name.length < 2 || name.length > 20) {
      if (!options?.silent) ElMessage.error('科目名称长度为 2-20')
      return false
    }

    savingKey.value = node._key
    try {
      const data: SaveBudgetConfigDTO = {
        name,
        level: node.level || 1,
        budgetTemplateId: templateId,
        configType: node.configType ?? ConfigTypeEnum.NORMAL,
      }
      if (node.parentId != null && !isTempId(node.parentId)) {
        data.parentId = String(node.parentId)
      }
      if (node.id != null && !isTempId(node.id)) {
        data.id = String(node.id)
      }

      const res: any = await saveBudgetConfigApi(data)
      if (!res?.status) return false

      const keepKey = node._key
      await getList()
      // 优先按 id，其次按同名+层级尝试回焦
      const savedId = res.info
      let nextKey: string | null = null
      if (savedId !== undefined && savedId !== null && savedId !== '') {
        walk(roots.value, (n) => {
          if (String(n.id) === String(savedId)) {
            nextKey = n._key
            return true
          }
        })
      }
      if (!nextKey) {
        walk(roots.value, (n) => {
          if (
            n.name === name &&
            n.level === data.level &&
            String(n.parentId || '') === String(data.parentId || '')
          ) {
            nextKey = n._key
            return true
          }
        })
      }
      await focusNode(nextKey || keepKey)
      return true
    } catch (error) {
      console.error('保存科目失败:', error)
      return false
    } finally {
      savingKey.value = null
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
    const snapshot = {
      name: ctx.node.name,
      level: ctx.node.level,
      parentId: ctx.node.parentId,
    }
    if ((ctx.node.name || '').trim().length >= 2) {
      await persist(ctx.node, { silent: true })
    }
    const anchorKey = focusKey.value
    let again = anchorKey ? findContext(roots.value, anchorKey) : null
    if (!again) {
      walk(roots.value, (n, parent, index, siblings) => {
        if (
          n.name === snapshot.name &&
          n.level === snapshot.level &&
          String(n.parentId || '') === String(snapshot.parentId || '')
        ) {
          again = { node: n, parent, index, siblings }
          return true
        }
      })
    }
    if (!again) return
    const newborn = createNode({
      level: again.node.level,
      parentId: again.node.parentId,
    })
    again.siblings.splice(again.index + 1, 0, newborn)
    roots.value = [...roots.value]
    await focusNode(newborn._key)
  }

  const addChild = async (key: string) => {
    let ctx = findContext(roots.value, key)
    if (!ctx) return
    if ((ctx.node.level || 1) >= BUDGET_CONFIG_MAX_LEVEL) {
      ElMessage.warning(`最多 ${BUDGET_CONFIG_MAX_LEVEL} 级`)
      return
    }

    // 必须挂在「被点击的节点」下，不能用 focusKey（点「下级」时
    // side 区 mousedown.prevent 不会切焦点，focus 常停在父级/兄弟上）
    const snapshot = {
      name: ctx.node.name,
      level: ctx.node.level,
      parentId: ctx.node.parentId,
      id: ctx.node.id,
    }

    if (isTempId(ctx.node.id)) {
      const ok = await persist(ctx.node)
      if (!ok) return
      // persist 会重载树并回焦，优先用回焦节点；否则按快照找回
      ctx = focusKey.value ? findContext(roots.value, focusKey.value) : null
      if (!ctx) {
        walk(roots.value, (n, parent, index, siblings) => {
          if (
            n.name === snapshot.name &&
            n.level === snapshot.level &&
            String(n.parentId || '') === String(snapshot.parentId || '')
          ) {
            ctx = { node: n, parent, index, siblings }
            return true
          }
        })
      }
      if (!ctx) return
    }

    const parent = ctx.node
    if ((parent.level || 1) >= BUDGET_CONFIG_MAX_LEVEL) {
      ElMessage.warning(`最多 ${BUDGET_CONFIG_MAX_LEVEL} 级`)
      return
    }
    parent.collapsed = false
    const child = createNode({
      level: (parent.level || 1) + 1,
      parentId: parent.id,
    })
    parent.children.push(child)
    roots.value = [...roots.value]
    await focusNode(child._key)
  }

  const getSubtreeDepth = (node: OutlineNode): number => {
    if (!node.children.length) return 1
    return 1 + Math.max(...node.children.map(getSubtreeDepth))
  }

  const indent = async (key: string) => {
    const ctx = findContext(roots.value, key)
    if (!ctx) return
    const { node, siblings, index } = ctx
    if (index <= 0) return
    const prev = siblings[index - 1]
    const nextLevel = (prev.level || 1) + 1
    if (nextLevel - 1 + getSubtreeDepth(node) > BUDGET_CONFIG_MAX_LEVEL) {
      ElMessage.warning(`最多 ${BUDGET_CONFIG_MAX_LEVEL} 级`)
      return
    }
    siblings.splice(index, 1)
    prev.collapsed = false
    node.parentId = prev.id
    updateLevels(node, nextLevel)
    prev.children.push(node)
    roots.value = [...roots.value]
    if (!isTempId(node.id)) {
      await persist(node)
    } else {
      await focusNode(node._key)
    }
  }

  const outdent = async (key: string) => {
    const ctx = findContext(roots.value, key)
    if (!ctx || !ctx.parent) return
    const { node, parent, siblings, index } = ctx
    if ((node.level || 1) <= 1) return

    const parentCtx = findContext(roots.value, parent._key)
    if (!parentCtx) return

    siblings.splice(index, 1)
    node.parentId = parent.parentId
    updateLevels(node, (parent.level || 1))
    parentCtx.siblings.splice(parentCtx.index + 1, 0, node)
    roots.value = [...roots.value]
    if (!isTempId(node.id)) {
      await persist(node)
    } else {
      await focusNode(node._key)
    }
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
    roots.value = [...roots.value]
    if (!isTempId(ctx.node.id) && (ctx.node.name || '').trim().length >= 2) {
      await persist(ctx.node)
    }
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
    ctx.node.name = name
    if ((name || '').trim().length >= 2) {
      await persist(ctx.node)
    }
  }

  return {
    loading,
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
    persist,
  }
}
