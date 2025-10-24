# BlankFillInput 填空题组件使用说明

## 📝 概述

`BlankFillInput` 是一个安全的填空题组件，使用 `{blank:n}` 占位符语法，**完全避免用户删除题目文本**的问题。

## ✅ 核心优势

### 1. **安全性：题目与答案完全分离**
```typescript
// 数据结构
{
  template: "星表渗碳聚酰亚胺膜的最大接地距离为 {blank:1}cm。最大接地距离超过60cm的膜数量为 {blank:2}",
  answers: ["5", "3"]
}
```

- ✅ 题目文本（`template`）是静态 `<span>`，**用户无法修改**
- ✅ 答案（`answers`）是独立的 `<Input>` 组件
- ✅ 即使用户删除输入内容，题目本身不受影响

### 2. **占位符语法自动校验**
```typescript
// 有效模板
"{blank:1} 加 {blank:2} 等于 {blank:3}"  // ✓ 连续编号

// 无效模板（自动提示错误）
"{blank:1} 加 {blank:3} 等于 {blank:4}"  // ✗ 编号不连续
"{blank:1} 加 {blank:1} 等于 {blank:2}"  // ✗ 编号重复
```

### 3. **响应式布局**
- **PC端**：内联显示，填空与文本混排
- **移动端**：题目与输入框分离，便于操作

## 🔧 使用方法

### 方式一：完整对象绑定（兼容旧版）

```vue
<template>
  <BlankFillInput
    v-model="formData"
    mode="answer"
    @change="handleChange"
  />
</template>

<script setup>
import BlankFillInput from './BlankFillInput.vue'
import { ref } from 'vue'

const formData = ref({
  template: "星表渗碳聚酰亚胺膜的最大接地距离为 {blank:1}cm。最大接地距离超过60cm的膜数量为 {blank:2}",
  answers: ["", ""]
})

const handleChange = ({ data, validation }) => {
  console.log('答案：', data.answers)
  console.log('完成度：', validation.completionRate + '%')
  console.log('是否有效：', validation.isValid)
}
</script>
```

### 方式二：题目答案分离绑定（推荐 ⭐）

```vue
<template>
  <BlankFillInput
    :template="questionTemplate"
    v-model="answers"
    mode="answer"
    @change="handleChange"
  />
</template>

<script setup>
import BlankFillInput from './BlankFillInput.vue'
import { ref } from 'vue'

// 题目模板（通常来自后端配置）
const questionTemplate = "1 + 1 = {blank:1}，2 + 2 = {blank:2}"

// 只绑定答案数组
const answers = ref(['', ''])

const handleChange = ({ template, answers, validation }) => {
  console.log('题目：', template)
  console.log('答案：', answers)
  console.log('完成度：', validation.completionRate + '%')
}
</script>
```

**为什么推荐方式二？**
- ✅ 题目和答案分离，数据结构更清晰
- ✅ 题目通常是固定的（来自表单配置），答案是用户填写的
- ✅ v-model 只管理答案，更符合表单设计习惯
- ✅ 适合在动态表单、SubTable 等场景中使用

### Props

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `modelValue` | `{ template: string, answers: string[] }` 或 `string[]` | - | **方式一**：完整对象；**方式二**：仅答案数组 |
| `template` | `string` | - | 独立的题目模板（方式二使用，优先级高于 modelValue.template） |
| `mode` | `'template' \| 'answer' \| 'view'` | `'answer'` | 模式：模板编辑/答题/查看 |
| `disabled` | `boolean` | `false` | 是否禁用输入 |
| `showStats` | `boolean` | `false` | 是否显示统计信息（查看模式） |

### Events

| 事件名 | 参数 | 说明 |
|--------|------|------|
| `update:modelValue` | `{ template: string, answers: string[] }` 或 `string[]` | **方式一**：完整对象；**方式二**：仅答案数组 |
| `change` | `{ data, validation }` 或 `{ template, answers, validation }` | **方式一**：data 包含完整对象；**方式二**：分离传递 template 和 answers |

### Exposed Methods

```typescript
// 通过 ref 调用
const blankInputRef = ref()

// 获取校验结果
const validation = blankInputRef.value.validate()
console.log(validation.isValid)        // 是否全部填写
console.log(validation.completionRate) // 完成度百分比
console.log(validation.errors)         // 错误列表

// 获取数据
const data = blankInputRef.value.getData()
console.log(data.template)  // 题目模板
console.log(data.answers)   // 答案数组
```

## 📖 三种模式

### 1. template 模式：编辑题目模板

```vue
<BlankFillInput
  v-model="formData"
  mode="template"
/>
```

**功能：**
- 多行文本输入框，输入题目模板
- 实时校验占位符语法
- 显示填空数量和错误提示

### 2. answer 模式：用户填写答案

```vue
<BlankFillInput
  v-model="formData"
  mode="answer"
/>
```

**功能：**
- 题目文本只读，无法修改
- 填空位置显示输入框
- 移动端自适应布局

### 3. view 模式：查看已填写答案

```vue
<BlankFillInput
  v-model="formData"
  mode="view"
  :showStats="true"
/>
```

**功能：**
- 只读模式，显示已填写的答案
- 可选显示完成度统计
- 答案高亮显示

## 🔍 占位符语法规则

### ✅ 有效语法

```
{blank:1}        # 正确：标准格式
{blank:2}        # 正确：连续编号
{blank:3}        # 正确：从1开始递增
```

### ❌ 无效语法

```
{blank:0}        # 错误：不能从0开始
{blank:1}..{blank:3}  # 错误：跳过了2
{blank:1}..{blank:1}  # 错误：重复编号
{blank: 1}       # 错误：冒号后有空格
{ blank:1 }      # 错误：花括号内有空格
__________       # 错误：使用下划线（旧方式，已废弃）
```

## 🎨 样式定制

```scss
.blank-fill-container {
  // 自定义输入框样式
  .blank-input-inline {
    :deep(.el-input__wrapper) {
      border-bottom: 2px solid var(--primary-color);
      background-color: #f5f5f5;
    }
  }

  // 自定义答案显示样式
  .blank-answer.filled {
    color: #67C23A;
    font-weight: bold;
  }
}
```

## 🔄 数据流示例

```typescript
// 1. 创建题目（template模式）
const templateData = ref({
  template: "水的沸点是 {blank:1}℃，冰点是 {blank:2}℃",
  answers: []
})

// 2. 用户答题（answer模式）
const answerData = ref({
  template: "水的沸点是 {blank:1}℃，冰点是 {blank:2}℃",
  answers: ["100", "0"]
})

// 3. 查看结果（view模式）
const viewData = ref({
  template: "水的沸点是 {blank:1}℃，冰点是 {blank:2}℃",
  answers: ["100", "0"]
})
```

## 🛡️ 安全性对比

### ❌ 旧方式（v-html + contenteditable）

```vue
<!-- 危险：用户可以删除题目 -->
<div contenteditable v-html="渲染后的HTML"></div>
```

**问题：**
- 用户可以删除/修改题目文字
- 复制粘贴导致格式混乱
- XSS 注入风险
- 数据不可控

### ✅ 新方式（模板拆分 + 独立组件）

```vue
<!-- 安全：题目与答案完全隔离 -->
<template v-for="segment in segments">
  <span v-if="segment.type === 'text'">{{ segment.content }}</span>
  <Input v-else-if="segment.type === 'blank'" v-model="answers[segment.index]" />
</template>
```

**优点：**
- 题目文本完全只读
- 每个填空独立可控
- 无XSS风险
- 数据结构清晰

## 📱 移动端适配

**PC端：**
```
水的沸点是 [输入框] ℃，冰点是 [输入框] ℃
```

**移动端：**
```
水的沸点是 [1] ℃，冰点是 [2] ℃

第 1 个填空：
[输入框]

第 2 个填空：
[输入框]
```

## 🔧 集成到 SubTable

```vue
<template #customColumn="{ row, column }">
  <BlankFillInput
    v-model="row[column.field]"
    mode="answer"
    :disabled="disabled"
  />
</template>
```

## ⚠️ 注意事项

1. **答案数组必须与填空数量一致**
   ```typescript
   // 正确
   { template: "{blank:1} + {blank:2}", answers: ["1", "2"] }
   
   // 错误：数量不匹配
   { template: "{blank:1} + {blank:2}", answers: ["1"] }
   ```

2. **填空编号必须从1开始连续递增**
   ```typescript
   // 正确
   "{blank:1} {blank:2} {blank:3}"
   
   // 错误：跳号
   "{blank:1} {blank:3} {blank:4}"
   ```

3. **模板变化时答案会重置**
   - 添加/删除填空位置时，原有答案可能丢失
   - 建议在模板确定后再填写答案

4. **占位符格式严格**
   ```typescript
   // 正确
   "{blank:1}"
   
   // 错误
   "{ blank:1 }"  // 有空格
   "{blank: 1}"   // 冒号后有空格
   "{BLANK:1}"    // 大写
   ```

## 🚀 未来扩展

可能的功能增强：
- [ ] 支持正则表达式校验答案
- [ ] 支持多个正确答案（答案1 或 答案2）
- [ ] 支持答案提示（hint）
- [ ] 支持答案评分权重
- [ ] 支持富文本题目（图片、公式）
- [ ] 导出为标准试卷格式（Word/PDF）

## 📞 技术支持

如有问题，请参考：
- OA模块填空题实现：`apps/oa/src/views/HumanResources/exam/components/QuestionOptions/Fill.vue`
- SubTable组件：`apps/common/views/LowCodeView/components/SubTable.vue`

