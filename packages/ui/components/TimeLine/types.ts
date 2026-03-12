import type { Component } from 'vue'
import type { IconProps } from '@element-plus/icons-vue'

export type TimelineType = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'rejected' | ''

export type TimelineSize = 'normal' | 'large'

export interface TimelineNode {
  content?: string
  timestamp?: string
  size?: TimelineSize
  type?: TimelineType
  color?: string
  icon?: Component | IconProps
  hollow?: boolean
  placement?: 'top' | 'bottom'
}

export interface TimelineItemProps extends TimelineNode {
  nodeStatus?: number
}

export interface TimelineProps {
  reverse?: boolean
}

export interface HandleInfo {
  id?: string | number
  nickname?: string
  label?: string
  avatar?: string
  key?: string
  nodeStatus?: number
  handleTime?: string
  description?: string
  nodeId?: string
  nodeName?: string
}

export interface NodeInfo extends TimelineNode {
  nodeName?: string
  nodeStatus?: number
  handleInfos?: HandleInfo[]
  nodeType?: number | string | boolean
}
