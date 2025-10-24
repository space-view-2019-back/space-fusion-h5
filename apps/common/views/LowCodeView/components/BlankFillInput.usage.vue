<template>
  <div class="blank-fill-demo p-6">
    <h2 class="text-2xl font-bold mb-6">填空题组件使用示例</h2>

    <!-- 示例1：模板编辑模式 -->
    <section class="demo-section mb-8">
      <h3 class="text-lg font-semibold mb-3">1. 模板编辑模式（template）</h3>
      <p class="text-sm text-gray-600 mb-3">
        用于创建题目模板，使用 {blank:1}、{blank:2} 标记填空位置
      </p>
      <BlankFillInput v-model="templateData" mode="template" />
      <div class="mt-3 p-3 bg-gray-100 rounded">
        <strong>当前数据：</strong>
        <pre>{{ JSON.stringify(templateData, null, 2) }}</pre>
      </div>
    </section>

    <!-- 示例2：答题模式 -->
    <section class="demo-section mb-8">
      <h3 class="text-lg font-semibold mb-3">2. 答题模式（answer）</h3>
      <p class="text-sm text-gray-600 mb-3">
        用户填写答案，题目文本不可修改
      </p>
      <BlankFillInput
        v-model="answerData"
        mode="answer"
        @change="handleAnswerChange"
      />
      <div class="mt-3 p-3 bg-gray-100 rounded">
        <strong>答案：</strong> {{ answerData.answers.join(', ') }}
        <br />
        <strong>完成度：</strong> {{ answerValidation.completionRate.toFixed(0) }}%
        <br />
        <strong>是否完成：</strong>
        <span :class="answerValidation.isValid ? 'text-green-600' : 'text-red-600'">
          {{ answerValidation.isValid ? '✓ 全部完成' : '✗ 未完成' }}
        </span>
      </div>
    </section>

    <!-- 示例3：查看模式 -->
    <section class="demo-section mb-8">
      <h3 class="text-lg font-semibold mb-3">3. 查看模式（view）</h3>
      <p class="text-sm text-gray-600 mb-3">只读模式，显示已填写的答案</p>
      <BlankFillInput
        v-model="viewData"
        mode="view"
        :showStats="true"
      />
    </section>

    <!-- 示例4：禁用状态 -->
    <section class="demo-section mb-8">
      <h3 class="text-lg font-semibold mb-3">4. 禁用状态</h3>
      <BlankFillInput
        v-model="answerData"
        mode="answer"
        :disabled="true"
      />
    </section>

    <!-- 示例5：复杂题目 -->
    <section class="demo-section mb-8">
      <h3 class="text-lg font-semibold mb-3">5. 复杂题目示例</h3>
      <p class="text-sm text-gray-600 mb-3">包含多个填空的长题目</p>
      <BlankFillInput v-model="complexData" mode="answer" />
    </section>

    <!-- 示例6：使用 ref 调用方法 -->
    <section class="demo-section mb-8">
      <h3 class="text-lg font-semibold mb-3">6. 程序化校验</h3>
      <BlankFillInput
        ref="blankInputRef"
        v-model="testData"
        mode="answer"
      />
      <div class="mt-3 space-x-2">
        <button
          @click="validateTest"
          class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          校验答案
        </button>
        <button
          @click="clearTest"
          class="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          清空答案
        </button>
      </div>
      <div v-if="testResult" class="mt-3 p-3 bg-blue-50 rounded">
        <strong>校验结果：</strong>
        <pre>{{ JSON.stringify(testResult, null, 2) }}</pre>
      </div>
    </section>

    <!-- 示例7：题目答案分离绑定（新方式） -->
    <section class="demo-section mb-8">
      <h3 class="text-lg font-semibold mb-3">7. 题目答案分离绑定（推荐）</h3>
      <p class="text-sm text-gray-600 mb-3">
        题目通过 template prop 传入，v-model 只绑定答案数组
      </p>
      <div class="border rounded p-4 bg-blue-50">
        <div class="mb-4">
          <label class="block text-sm font-medium mb-2">答题模式：</label>
          <BlankFillInput
            :template="separatedTemplate"
            v-model="separatedAnswers"
            mode="answer"
            @change="handleSeparatedChange"
          />
        </div>
        <div class="mt-3 p-3 bg-white rounded">
          <strong>题目模板（template prop）：</strong>
          <pre class="text-xs">{{ separatedTemplate }}</pre>
          <strong class="mt-2 block">答案数组（v-model）：</strong>
          <pre class="text-xs">{{ JSON.stringify(separatedAnswers, null, 2) }}</pre>
          <strong class="mt-2 block">完成度：</strong>
          <span>{{ separatedValidation.completionRate.toFixed(0) }}%</span>
        </div>
      </div>
      <div class="mt-4 border rounded p-4 bg-green-50">
        <div class="mb-4">
          <label class="block text-sm font-medium mb-2">查看模式：</label>
          <BlankFillInput
            :template="separatedTemplate"
            v-model="separatedViewAnswers"
            mode="view"
            :showStats="true"
          />
        </div>
      </div>
    </section>

    <!-- 实际应用场景示例 -->
    <section class="demo-section mb-8">
      <h3 class="text-lg font-semibold mb-3">8. 实际应用：质量检查表</h3>
      <p class="text-sm text-gray-600 mb-3">
        模拟在 SubTable 中使用填空题
      </p>
      <div class="border rounded p-4">
        <div class="mb-4">
          <label class="block text-sm font-medium mb-2">检查项目：</label>
          <div class="text-base">星表渗碳聚酰亚胺膜检查</div>
        </div>
        <div class="mb-4">
          <label class="block text-sm font-medium mb-2">检查要点：</label>
          <BlankFillInput v-model="qualityCheckData" mode="answer" />
        </div>
        <div class="mb-4">
          <label class="block text-sm font-medium mb-2">备注：</label>
          <textarea
            class="w-full border rounded p-2"
            rows="2"
            placeholder="其他备注信息"
          ></textarea>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import BlankFillInput from './BlankFillInput.vue'

// 示例1：模板数据
const templateData = ref({
  template: '请使用 {blank:1}、{blank:2} 标记填空位置',
  answers: [],
})

// 示例2：答题数据
const answerData = ref({
  template: '水的沸点是 {blank:1}℃，冰点是 {blank:2}℃',
  answers: ['', ''],
})

const answerValidation = reactive({
  isValid: false,
  completionRate: 0,
  errors: [],
})

const handleAnswerChange = ({ data, validation }: any) => {
  Object.assign(answerValidation, validation)
}

// 示例3：查看数据
const viewData = ref({
  template:
    '星表渗碳聚酰亚胺膜的最大接地距离为 {blank:1}cm。最大接地距离超过60cm的膜数量为 {blank:2}',
  answers: ['5', '3'],
})

// 示例5：复杂题目
const complexData = ref({
  template: `根据检查结果填写：
1. 星表渗碳聚酰亚胺膜的最大接地距离为 {blank:1}cm
2. 最大接地距离超过60cm的膜数量为 {blank:2}
3. 检查时间：{blank:3}
4. 检查人员：{blank:4}`,
  answers: ['', '', '', ''],
})

// 示例6：程序化校验
const blankInputRef = ref()
const testData = ref({
  template: '1 + 1 = {blank:1}，2 + 2 = {blank:2}',
  answers: ['', ''],
})
const testResult = ref<any>(null)

const validateTest = () => {
  if (blankInputRef.value) {
    testResult.value = blankInputRef.value.validate()
  }
}

const clearTest = () => {
  testData.value.answers = ['', '']
  testResult.value = null
}

// 示例7：题目答案分离绑定
const separatedTemplate = '1 + 1 = {blank:1}，2 + 2 = {blank:2}'
const separatedAnswers = ref(['', ''])
const separatedViewAnswers = ref(['2', '4'])

const separatedValidation = reactive({
  isValid: false,
  completionRate: 0,
  errors: [],
})

const handleSeparatedChange = ({ template, answers, validation }: any) => {
  console.log('分离绑定 - 题目:', template)
  console.log('分离绑定 - 答案:', answers)
  Object.assign(separatedValidation, validation)
}

// 示例8：质量检查表
const qualityCheckData = ref({
  template:
    '星表渗碳聚酰亚胺膜的最大接地距离为 {blank:1}cm。最大接地距离超过60cm的膜数量为 {blank:2}',
  answers: ['', ''],
})
</script>

<style scoped lang="scss">
.blank-fill-demo {
  max-width: 1200px;
  margin: 0 auto;

  .demo-section {
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 20px;
    background: white;

    h3 {
      color: #1f2937;
    }

    pre {
      font-size: 12px;
      margin-top: 8px;
      white-space: pre-wrap;
      word-break: break-word;
    }
  }

  button {
    transition: all 0.2s;

    &:active {
      transform: scale(0.95);
    }
  }
}
</style>

