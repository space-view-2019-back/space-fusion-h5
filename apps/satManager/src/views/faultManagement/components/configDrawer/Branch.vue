<template>
  <div class="branch-container">
    <div
      v-for="(item, index) in data.children"
      :key="item.fakeId"
      :class="[index % 2 === 0 ? 'branch1' : 'branch2']"
      :style="{ marginBottom: item.isLast ? '10px' : '24px' }"
    >
      <!-- 条件 -->
      <Condition
        v-if="item.type === 'condition'"
        v-bind="$attrs"
        :index="index"
        :class="[index % 2 === 0 ? 'condition1' : 'condition2']"
        :data="item"
      />
      <!-- 分支 -->
      <div
        v-if="item.type === 'branch' && item.children.length > 0"
        class="branch-container-box"
      >
        <Branch :data="item" v-bind="$attrs" />
        <div class="logic-text" v-if="!item.isLast">
          <div class="logic-text-line"></div>
          <span>{{ item.logic === 'or' ? '或' : '且' }}</span>
          <div class="logic-text-line"></div>
        </div>
        <div class="logic-btns" v-if="item.isLast && !readonly">
          <Button
            :icon="Plus"
            size="small"
            type="primary"
            plain
            @click="addBranch(item.fakeId, 'and')"
          >
            且
          </Button>
          <Button
            :icon="Plus"
            size="small"
            type="primary"
            plain
            @click="addBranch(item.fakeId, 'or')"
          >
            或
          </Button>
          <Button
            type="danger"
            plain
            class="logic-btns-del"
            size="small"
            v-if="index !== 0"
            @click="delBranch(item.fakeId)"
          >
            删除
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Plus } from '@element-plus/icons-vue'

import { computed } from 'vue'

import { Button } from '@monorepo/ui'

import { useFaultManagementStore } from '@/store'

import { createBranchCondition } from '../../hooks/useCreateData'
import Branch from './Branch.vue'
import Condition from './Condition.vue'

const emit = defineEmits(['addBranch', 'delBranch'])

withDefaults(
  defineProps<{
    data: any
  }>(),
  {
    data: () => ({}),
  }
)
const FMStore = useFaultManagementStore()
const readonly = computed(() => FMStore.readonly)

const addBranch = (fakeId: any, logic: any) => {
  let newBranch = createBranchCondition()
  emit('addBranch', fakeId, newBranch, logic)
}

const delBranch = (fakeId: any) => {
  emit('delBranch', fakeId)
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.branch-container {
  &-box {
    padding: 10px 10px 0;
    margin-bottom: 10px;
    border: 1px solid #ccc;
    position: relative;
  }
  .branch1 {
    background-color: var(--warning-color-9);
  }
  .branch2 {
    background-color: var(--warning-color-8);
  }
  .condition1 {
    background-color: var(--primary-color-9);
  }
  .condition2 {
    background-color: var(--tag-bg-success-9);
  }
  .logic-text {
    display: inline-block;
    position: absolute;
    display: flex;
    align-items: center;
    width: 100%;
    bottom: -20px;
    left: 0;
    text-align: center;
    color: #409eff;
    height: 16px;
    line-height: 16px;
    .logic-text-line {
      flex: 1;
      height: 1px;
      background-color: #e4e7ed;
      &:first-child {
        margin-right: 20px;
      }
      &:last-child {
        margin-left: 20px;
      }
    }
  }
  .logic-btns {
    margin: 0 0 10px;
    width: 100%;
    text-align: left;
  }
}
</style>
