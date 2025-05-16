<template>
  <div>
    <el-popover
      placement="top-start"
      title="Title"
      trigger="hover"
      content="this is content, this is content, this is content"
    >
      <template #reference>
        <Button size="small" circle>{{ data.btn_text }}</Button>
      </template>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'

import { Button } from '@monorepo/ui'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({
      id: '',
      btn_text: '1',
      content:
        '公司知识库开发指南系统设置 completion知识库知识库添加知识库添加，需要指定名称和相关的使用人员知识库列表返回所有知识库列表，按最最近更新时间排序0文档：',
      document_id: '',
      document_name: '公司知识库开发指南',
      dataset_id: '',
      image_id: '',
      positions: [],
      url: null,
    }),
  },
})
</script>

<style scoped lang="scss"></style>
