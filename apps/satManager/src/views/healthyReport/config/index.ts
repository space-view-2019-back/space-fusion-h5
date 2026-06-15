/** 节点类型：1=区间类, 2=统计类, 3=状态类 */
export enum NodeType {
  /** 区间类 */
  INTERVAL = 1,
  /** 统计类 */
  STATISTICS = 2,
  /** 状态类 */
  STATE = 3,
}

/** 节点类型 → 展示标签 */
export const NODE_TYPE_LABEL_MAP: Record<NodeType, string> = {
  [NodeType.INTERVAL]: '区间类',
  [NodeType.STATISTICS]: '统计类',
  [NodeType.STATE]: '状态类',
}

/** 节点类型下拉选项 */
export const NODE_TYPE_OPTIONS = [
  { label: '区间类', value: NodeType.INTERVAL },
  { label: '统计类', value: NodeType.STATISTICS },
  { label: '状态类', value: NodeType.STATE },
]

/** 默认子节点类型为状态类 */
export const DEFAULT_CHILD_NODE_TYPE = NodeType.STATE
