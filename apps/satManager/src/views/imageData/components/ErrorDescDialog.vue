<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="50%"
    top="10vh"
    append-to-body
    align-center
    :show-close="false"
    :close-on-click-modal="false"
    destroy-on-close
    class="error-desc-dialog"
    body-class="error-desc-dialog-body"
    @close="handleClose"
  >
    <template #header>
      <div class="error-header">
        <div class="error-header__left">
          <div class="error-header__icon">
            <el-icon :size="18"><WarningFilled /></el-icon>
          </div>
          <div>
            <div class="error-header__title">异常描述</div>
          </div>
        </div>
        <button
          type="button"
          class="error-header__close"
          aria-label="关闭"
          @click="handleClose"
        >
          <el-icon :size="16"><Close /></el-icon>
        </button>
      </div>
    </template>

    <div class="error-panel">
      <div class="error-panel__scroll">
        <div
          v-if="renderedHtml"
          class="markdown-content"
          v-html="renderedHtml"
        />
        <div v-else class="empty-tip">
          <el-icon :size="28" class="empty-tip__icon"><Document /></el-icon>
          <div>暂无异常描述内容</div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="error-footer">
        <Button type="primary" size="small" @click="handleClose">知道了</Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { Close, Document, WarningFilled } from '@element-plus/icons-vue'
import { marked } from 'marked'

import { computed, ref, watch } from 'vue'

import { ElIcon } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'

marked.use({ gfm: true, breaks: true })

const props = defineProps<{
  modelValue: boolean
  content?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const dialogVisible = ref(false)

watch(
  () => props.modelValue,
  (val) => {
    dialogVisible.value = val
  },
  { immediate: true }
)

watch(dialogVisible, (val) => {
  emit('update:modelValue', val)
})

const renderedHtml = computed(() => {
  if (!props.content) return ''
  return `<div class="md-theme">${marked.parse(props.content) as string}</div>`
})

const handleClose = () => {
  dialogVisible.value = false
}
</script>

<style scoped lang="scss">
.error-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.error-header__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.error-header__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: var(--warning-color);
  background: var(--warning-color-9);
  border: 1px solid var(--warning-color-8);
}

.error-header__title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--text-primary);
}

.error-header__sub {
  margin-top: 2px;
  font-size: 12px;
  color: var(--text-regular);
}

.error-header__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  background: transparent;
  color: var(--text-regular);
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;

  &:hover {
    color: var(--text-primary);
    border-color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 12%, transparent);
  }
}

.error-panel {
  overflow: hidden;
  border: 1px solid var(--border-dark);
  border-radius: 12px;
  background: var(--fill-dark);
}

.error-panel__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  font-size: 12px;
  color: var(--text-regular);
  border-bottom: 1px solid var(--border-dark);
  background: color-mix(in srgb, var(--el-color-primary) 6%, transparent);
}

.meta-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--warning-color);
  box-shadow: 0 0 0 3px var(--warning-color-9);
}

.error-panel__scroll {
  max-height: 56vh;
  overflow-y: auto;
  padding: 18px 20px 20px;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: var(--fill-darker);
  }
}

.empty-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 180px;
  color: var(--text-regular);
  font-size: 13px;
}

.empty-tip__icon {
  opacity: 0.55;
}

.error-footer {
  display: flex;
  justify-content: flex-end;
}

.markdown-content {
  :deep(.md-theme) {
    color: var(--text-primary) !important;
    font-size: 14px;
    line-height: 1.8;
    background-color: transparent !important;
    padding: 0 !important;
    word-break: break-word;

    h1,
    h2,
    h3,
    h4,
    h5,
    h6 {
      margin: 18px 0 10px;
      font-weight: 600;
      line-height: 1.35;
      color: var(--text-primary) !important;
    }

    h1 {
      font-size: 22px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--border-dark);
    }

    h2 {
      font-size: 18px;
    }

    h3 {
      font-size: 16px;
    }

    p,
    li,
    td,
    th,
    span,
    strong,
    em {
      color: inherit;
    }

    p {
      margin: 0 0 12px;
    }

    ul,
    ol {
      padding-left: 1.35em;
      margin: 0 0 12px;
      color: var(--text-primary);
    }

    li + li {
      margin-top: 6px;
    }

    a {
      color: var(--el-color-primary) !important;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    code {
      font-family:
        ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.9em;
      padding: 2px 6px;
      border-radius: 4px;
      color: var(--el-color-primary) !important;
      background: var(--fill-light) !important;
      border: 1px solid var(--border-dark);
    }

    pre {
      margin: 0 0 14px;
      padding: 14px 16px;
      border-radius: 10px;
      overflow-x: auto;
      background: var(--fill-light) !important;
      border: 1px solid var(--border-dark);
      color: var(--text-primary) !important;

      code {
        padding: 0;
        border: none;
        color: var(--text-primary) !important;
        background: transparent !important;
      }
    }

    blockquote {
      margin: 0 0 14px;
      padding: 10px 14px;
      border-left: 3px solid var(--warning-color);
      border-radius: 0 8px 8px 0;
      background: var(--warning-color-9) !important;
      color: var(--text-regular) !important;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 0 0 14px;
      font-size: 13px;
      overflow: hidden;
      border-radius: 8px;
      color: var(--text-primary);

      th,
      td {
        border: 1px solid var(--border-dark);
        padding: 9px 12px;
        text-align: left;
        color: var(--text-primary);
        background: transparent;
      }

      th {
        background: var(--fill-light) !important;
        font-weight: 600;
      }

      tr:nth-child(even) td {
        background: color-mix(in srgb, var(--fill-light) 55%, transparent);
      }
    }

    hr {
      margin: 18px 0;
      border: none;
      border-top: 1px solid var(--border-dark);
    }

    img {
      max-width: 100%;
      border-radius: 8px;
      border: 1px solid var(--border-dark);
    }
  }
}
</style>

<style lang="scss">
.error-desc-dialog {
  .el-dialog__header {
    margin: 0;
    padding: 16px 20px 12px;
    border-bottom: 1px solid var(--border-dark);
  }

  .el-dialog__body,
  .error-desc-dialog-body {
    padding: 16px 20px 8px !important;
  }

  .el-dialog__footer {
    padding: 12px 20px 16px;
    border-top: 1px solid var(--border-dark);
  }
}

/* 覆盖 vditor 默认浅色字色，跟随 :root / :root.dark 主题变量 */
:root.dark .error-desc-dialog .md-theme {
  color: var(--text-primary) !important;
}
</style>
