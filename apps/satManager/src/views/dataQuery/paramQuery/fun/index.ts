export const TreeProcessorFun = () => {
  interface TreeNode {
    atv?: any
    checked?: boolean
    children?: TreeNode[]
    [key: string]: any
  }

  class TreeProcessor {
    private CHUNK_SIZE = 200
    private CHUNK_DELAY = 0

    /**
     * 清除节点的属性
     */
    private cleanNode(node: TreeNode): TreeNode {
      const { atv, checked, ...rest } = node
      if (rest.children && Array.isArray(rest.children)) {
        rest.children = rest.children.map((child) => this.cleanNode(child))
      }
      return rest
    }

    /**
     * 分片处理
     */
    private async processChunk(nodes: TreeNode[]): Promise<TreeNode[]> {
      const chunks: TreeNode[][] = []
      for (let i = 0; i < nodes.length; i += this.CHUNK_SIZE) {
        chunks.push(nodes.slice(i, i + this.CHUNK_SIZE))
      }

      const results: TreeNode[] = []
      for (const chunk of chunks) {
        const processedChunk = chunk.map((node) => this.cleanNode(node))
        results.push(...processedChunk)

        if (this.CHUNK_DELAY > 0) {
          await new Promise((resolve) => setTimeout(resolve, this.CHUNK_DELAY))
        } else {
          await new Promise((resolve) => setTimeout(resolve, 0))
        }
      }

      return results
    }

    /**
     * Worker处理
     */
    private processInWorker(data: TreeNode[]): Promise<TreeNode[]> {
      return new Promise((resolve, reject) => {
        const workerCode = `
          function cleanNode(node) {
            const { atv, checked, ...rest } = node;
            if (rest.children && Array.isArray(rest.children)) {
              rest.children = rest.children.map(child => cleanNode(child));
            }
            return rest;
          }
  
          self.onmessage = function(e) {
            try {
              const result = e.data.map(node => cleanNode(node));
              self.postMessage(result);
            } catch (error) {
              self.postMessage({ error: error.message });
            }
          };
        `

        const blob = new Blob([workerCode], { type: 'application/javascript' })
        const worker = new Worker(URL.createObjectURL(blob))

        worker.onmessage = (e) => {
          if (e.data.error) {
            reject(new Error(e.data.error))
          } else {
            resolve(e.data)
          }
          worker.terminate()
        }

        worker.onerror = (error) => {
          reject(error)
          worker.terminate()
        }

        worker.postMessage(data)
      })
    }

    /**
     * 公共方法
     */
    public async removeProperties(
      data: TreeNode[],
      options: {
        useWorker?: boolean
        chunkSize?: number
        chunkDelay?: number
      } = {}
    ): Promise<TreeNode[]> {
      if (options.chunkSize) this.CHUNK_SIZE = options.chunkSize
      if (options.chunkDelay) this.CHUNK_DELAY = options.chunkDelay

      const totalNodes = this.countNodes(data)

      try {
        if (options.useWorker && totalNodes > 10000) {
          return await this.processInWorker(data)
        } else if (totalNodes > 200) {
          return await this.processChunk(data)
        } else {
          return data.map((node) => this.cleanNode(node))
        }
      } catch (error) {
        console.error('Processing error:', error)
        throw error
      }
    }

    private countNodes(nodes: TreeNode[]): number {
      return nodes.reduce((count, node) => {
        return count + 1 + (node.children ? this.countNodes(node.children) : 0)
      }, 0)
    }
  }

  return TreeProcessor
}

export const deepGroupFun = () => {
  interface BaseItem {
    group?: Array<{ id: number; label: string }>
    children?: BaseItem[]
    l?: string
    key: string
    [key: string]: any
  }

  /**
   * 根据group中的label属性对对象进行分类
   */
  async function categorizeByGroupNames(
    items: BaseItem[]
  ): Promise<{ [key: string]: BaseItem[] }> {
    const categorizedResult: { [key: string]: BaseItem[] } = {}

    function processItems(items: BaseItem[]) {
      for (const item of items) {
        // 如果当前项有group且不为空，进行分类
        if (item.group && Array.isArray(item.group) && item.group.length > 0) {
          item.group.forEach((groupItem) => {
            if (groupItem.label) {
              if (!categorizedResult[groupItem.label]) {
                categorizedResult[groupItem.label] = []
              }
              // 存储时去掉group和children属性
              const { group, children, ...itemWithoutGroupAndChildren } = item
              categorizedResult[groupItem.label].push(
                itemWithoutGroupAndChildren
              )
            }
          })
        }

        // 如果有children，递归处理
        if (item.children && Array.isArray(item.children)) {
          processItems(item.children)
        }
      }
    }

    processItems(items)
    return categorizedResult
  }

  // 使用示例
  async function example(testData: any) {
    try {
      const result = await categorizeByGroupNames(testData)
      return result
    } catch (error) {
      console.error('处理出错:', error)
    }
  }

  // 运行示例
  return example
}

export const resetSelectedKeyStatus = () => {
  interface TreeNode {
    key: string
    v?: string
    label: string
    children?: TreeNode[]
    l?: string
    atv?: number
    checked?: boolean
    packId?: string
    satelliteName?: string
    satelliteId?: string
    group?: any[]
  }

  interface SelectedStatus {
    checked: boolean
    partialChecked: boolean
  }

  interface SelectedKey {
    [key: string]: SelectedStatus
  }

  function resetSelectedKeyStatus(
    tree: TreeNode[],
    selectedKey: SelectedKey
  ): SelectedKey {
    // 创建一个新的对象而不是复制原对象
    const newSelectedKey: SelectedKey = {}
    const validKeys = new Set<string>()

    // 收集所有有效的key
    function collectValidKeys(node: TreeNode): void {
      validKeys.add(node.key)
      if (node.children) {
        node.children.forEach((child) => collectValidKeys(child))
      }
    }

    // 检查节点及其所有子节点的状态
    function checkNodeAndChildren(node: TreeNode): {
      checked: number
      total: number
    } {
      if (!node.children || node.children.length === 0) {
        if (selectedKey[node.key]?.checked) {
          newSelectedKey[node.key] = {
            checked: true,
            partialChecked: false,
          }
          return { checked: 1, total: 1 }
        }
        return { checked: 0, total: 1 }
      }

      const childStats = node.children.reduce(
        (acc, child) => {
          const childResult = checkNodeAndChildren(child)
          return {
            checked: acc.checked + childResult.checked,
            total: acc.total + childResult.total,
          }
        },
        { checked: 0, total: 0 }
      )

      // 只有当有选中的子节点时才更新当前节点的状态
      if (childStats.checked > 0) {
        newSelectedKey[node.key] = {
          checked: true,
          partialChecked: childStats.checked < childStats.total,
        }
      }

      return childStats
    }

    // 首先收集所有有效的key
    tree.forEach((node) => collectValidKeys(node))

    // 检查根节点的状态
    const rootStats = tree.reduce(
      (acc, node) => {
        const nodeResult = checkNodeAndChildren(node)
        return {
          checked: acc.checked + nodeResult.checked,
          total: acc.total + nodeResult.total,
        }
      },
      { checked: 0, total: 0 }
    )

    // 如果只有部分节点被选中，根节点应该是半选状态
    if (rootStats.checked > 0 && rootStats.checked < rootStats.total) {
      tree.forEach((node) => {
        if (selectedKey[node.key]?.checked) {
          newSelectedKey[node.key] = {
            checked: true,
            partialChecked: true,
          }
        }
      })
    }

    return newSelectedKey
  }

  return resetSelectedKeyStatus
}
