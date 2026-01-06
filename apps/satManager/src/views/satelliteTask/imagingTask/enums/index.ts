/**
 * 成像任务相关枚举定义
 */

/**
 * 任务类型枚举 (与后端接口对应)
 */
export enum TaskType {
  TELEMETRY_PLAN = 1, // 测控任务
  DATA_TRANSMISSION_TASK = 2, // 数传任务
  IMAGING_TASK = 3, // 成像任务
}

/**
 * 指令模板类型枚举 (与后端接口对应)
 */
export enum TemplateType {
  DATA_TRANSMISSION_TEMPLATE = 1, // 数传指令模板
  IMAGING_TEMPLATE = 2, // 成像指令模板
}

/**
 * 块类型枚举 (与后端接口对应)
 */
export enum BlockCategory {
  INSTRUCTION_BLOCK = 1, // 指令块
  DATA_BLOCK = 2, // 数据块
}

/**
 * 星时偏移基准时间枚举 (与后端接口对应)
 */
export enum OffsetTimeType {
  TASK_START_TIME = 1, // 任务开始时间
  TASK_END_TIME = 2, // 任务结束时间
}

/**
 * 用户选项类型枚举 (与后端接口对应)
 */
export enum UserOptionType {
  FIXED_VALUE = 1, // 固定值
  SELECTABLE_VALUE = 2, // 可选值
  INPUT_VALUE = 3, // 用户输入值
}

/**
 * 任务类型显示名称映射
 */
export const TaskTypeLabel: Record<TaskType, string> = {
  [TaskType.TELEMETRY_PLAN]: '测控任务',
  [TaskType.DATA_TRANSMISSION_TASK]: '数传任务',
  [TaskType.IMAGING_TASK]: '成像任务',
}

/**
 * 模板类型显示名称映射
 */
export const TemplateTypeLabel: Record<TemplateType, string> = {
  [TemplateType.DATA_TRANSMISSION_TEMPLATE]: '数传指令模板',
  [TemplateType.IMAGING_TEMPLATE]: '成像指令模板',
}

/**
 * 块类型显示名称映射
 */
export const BlockCategoryLabel: Record<BlockCategory, string> = {
  [BlockCategory.INSTRUCTION_BLOCK]: '指令块',
  [BlockCategory.DATA_BLOCK]: '数据块',
}

/**
 * 偏移时间类型显示名称映射
 */
export const OffsetTimeTypeLabel: Record<OffsetTimeType, string> = {
  [OffsetTimeType.TASK_START_TIME]: '任务开始时间',
  [OffsetTimeType.TASK_END_TIME]: '任务结束时间',
}

/**
 * 用户选项类型显示名称映射
 */
export const UserOptionTypeLabel: Record<UserOptionType, string> = {
  [UserOptionType.FIXED_VALUE]: '固定值',
  [UserOptionType.SELECTABLE_VALUE]: '可选值',
  [UserOptionType.INPUT_VALUE]: '用户输入值',
}
