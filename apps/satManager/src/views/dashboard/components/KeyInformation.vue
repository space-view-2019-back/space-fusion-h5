<template>
  <div>
    <div class="key-information">
      <div class="key-information-content" id="scroll-container">
        <div id="scroll-content">
          <message-box
            v-for="(item, index) in keyInformations"
            :key="index"
            :keyInformation="item"
            :renderedHtml="renderedHtmlMap[index]"
            @click="curveQuery(item)"
            :class="{
              'last-one': index === keyInformations.length - 1,
              'is-alarm': item.msgType === 4,
            }"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { toRef } from 'vue'
import MessageBox from './MessageBox.vue'
import { useMarkdownRenderer } from '../hooks/useMarkdownRenderer'

const props = withDefaults(
  defineProps<{
    keyInformations: any[]
  }>(),
  {
    keyInformations: () => [],
  }
)

const emit = defineEmits<{
  (e: 'curveQuery', item: any): void
}>()

const { renderedHtmlMap } = useMarkdownRenderer(toRef(props, 'keyInformations'))

const curveQuery = (item: any) => {
  if (item.msgType === 4) {
    emit('curveQuery', item)
  }
}
</script>

<style lang="scss" scoped>
.key-information {
  width: 100%;
  height: 100%;

  .key-information-content {
    height: 100%;
    overflow: auto;
    .last-one {
      margin-bottom: 8px;
      &::before {
        display: none !important;
      }
    }
    .is-alarm {
      cursor: pointer;
      &:hover {
        background: rgba(255, 255, 255, 0.1);
      }
    }
    &::-webkit-scrollbar {
      display: block !important;
      width: 5px;
      height: 5px;
    }
    &::-webkit-scrollbar-track {
      border-radius: 2px;
    }
    /* 纵向滚动条 */
    &::-webkit-scrollbar-thumb:vertical {
      border-radius: 5px 0 0 5px;
      background-color: #6cc3c5;
    }
    &::-webkit-scrollbar-thumb:hover {
      background: #8bf1f3;
    }
    &::-webkit-scrollbar-corner {
      background: #18fefe;
    }
  }
}
</style>

<style lang="scss"></style>
