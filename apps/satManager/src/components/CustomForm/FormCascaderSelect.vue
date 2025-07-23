<template>
  <div class="cascader-wrapper">
    <div class="cascader-container h-full" ref="containerRef">
      <div
        class="h-full pr-[15px]"
        :class="[
          { active: isPanelVisible, 'cascader-input': !showType },
          showType,
        ]"
        @click="togglePanel"
      >
        <input
          type="text"
          readonly
          :value="selectedLabel"
          :placeholder="placeholder"
        />
        <svg-icon
          icon-class="arrowtriangle"
          size="10px"
          class="transition-all duration-300"
          :class="[isPanelVisible ? 'rotate-[450deg]' : 'rotate-[270deg]']"
          :color="'#8e8e8e'"
        />
      </div>
    </div>

    <!-- 使用Teleport将下拉面板传送到body -->
    <Teleport to="body">
      <transition
        name="cascader-fade"
        @before-enter="beforeEnter"
        @enter="enter"
        @after-enter="afterEnter"
        @before-leave="beforeLeave"
        @leave="leave"
        @after-leave="afterLeave"
      >
        <div
          v-if="isPanelVisible && optionsList && optionsList.length"
          class="cascader-dropdown"
          :style="dropdownStyle"
          @click.stop
        >
          <div class="cascader-panel">
            <ul
              v-for="(items, level) in optionsList"
              :key="level"
              class="cascader-menu"
              v-auto-animate
            >
              <li
                v-for="item in items"
                :key="item.value"
                :class="{
                  'cascader-menu-item': true,
                  'is-active': isActive(item, level),
                }"
                @click="handleItemClick(item, level)"
              >
                {{ item.label || item.deptName || item.name }}
                <span
                  class="arrow-right"
                  v-if="item.children && item.children.length"
                >
                  <svg-icon
                    icon-class="arrow-top"
                    size="16px"
                    class="mr-1 rotate-90 transition-all duration-300"
                    :color="isActive(item, level) ? '#a9dfd8' : '#8e8e8e'"
                  />
                </span>
              </li>
            </ul>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

import SvgIcon from '@/components/SvgIcon/index.vue'

export default {
  name: 'Cascader',
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
    options: {
      type: Array,
      // 文本 label
      // 值 id | onlyKey
      // 子级 children
      required: true,
    },
    placeholder: {
      type: String,
      default: '请选择',
    },
    onlyKey: {
      type: String,
      default: 'id',
    },
    showType: {
      type: String,
      default: 'cascader-input',
    },
  },

  setup(props, { emit }) {
    const isPanelVisible = ref(false)

    const selected = ref([])
    const optionsList = ref([[]])
    const containerRef = ref(null)
    const dropdownStyle = ref({
      position: 'fixed',
      top: '0px',
      left: '0px',
      zIndex: 999999999999, // 提高z-index确保显示在最上层
    })

    // 动画钩子函数
    const beforeEnter = (el) => {
      el.style.opacity = 0
      el.style.transform = 'translateY(-5px)'
    }

    const enter = (el) => {
      el.style.transition = 'opacity 0.1s ease-out, transform 0.3s ease-out '
      el.style.opacity = 1
      el.style.transform = 'translateY(0)'
    }

    const afterEnter = (el) => {
      el.style.transition = ''
    }

    const beforeLeave = (el) => {
      el.style.opacity = 1
      el.style.transform = 'translateY(0)'
    }

    const leave = (el) => {
      el.style.transition = 'opacity 0.1s ease-out, transform 0.3s ease-out '
      el.style.opacity = 0
      el.style.transform = 'translateY(-5px)'
    }

    const afterLeave = (el) => {
      el.style.transition = ''
      el.style.transform = ''
    }

    // 更新下拉面板位置
    const updateDropdownPosition = () => {
      if (containerRef.value) {
        const rect = containerRef.value.getBoundingClientRect()
        // 获取视口高度
        const viewportHeight = window.innerHeight
        // 计算元素底部距离视口底部的距离
        const distanceFromBottom = viewportHeight - rect.bottom

        // 使用距离 | 最大270多出为滚动条
        let space = props.options.length * 35
        if (space > 320) {
          space = 320
        }
        console.log(distanceFromBottom, '--- distanceFromBottom  ')

        // 判断距离是否小于等于200px
        if (distanceFromBottom >= space) {
          dropdownStyle.value = {
            position: 'fixed',
            top: `${rect.bottom + 6}px`,
            left: `${rect.left}px`,
            minWidth: `160px`,
            zIndex: 2000,
          }
        } else {
          dropdownStyle.value = {
            position: 'absolute',
            top: `${rect.top - 306}px`,
            left: `${rect.left}px`,
            minWidth: `160px`,
            zIndex: 2000,
          }
        }
      }
    }

    // 点击body关闭面板的处理函数
    const handleBodyClick = (e) => {
      const container = containerRef.value
      if (
        isPanelVisible.value &&
        container &&
        !container.contains(e.target) &&
        !e.target.closest('.cascader-dropdown')
      ) {
        closePanel()
      }
    }

    onMounted(() => {
      window.addEventListener('resize', updateDropdownPosition)
      document.body.addEventListener('click', handleBodyClick)
    })

    onUnmounted(() => {
      window.addEventListener('resize', updateDropdownPosition)
      document.body.removeEventListener('click', handleBodyClick)
    })

    const selectedLabel = computed(() => {
      if (!selected.value.length) return ''
      const lastChild = selected.value[selected.value.length - 1]
      return lastChild.label || lastChild.deptName
    })
    const init = () => {
      nextTick(() => {
        if (!optionsList.value || !optionsList.value.length) {
          return setTimeout(() => {
            initOptions()
            init()
          }, 100)
        }
        if (
          Array.isArray(optionsList.value[0]) &&
          !optionsList.value[0].length
        ) {
          return setTimeout(() => {
            initOptions()
            init()
          }, 100)
        }
        if (Array.isArray(props.modelValue) && props.modelValue.length) {
          selected.value = []
          optionsList.value = [props.options]
          let nextNode = {}
          props.modelValue.forEach((item, index) => {
            if (!index) {
              nextNode = props.options.find(
                (node) => node[props.onlyKey] == item
              )
              selected.value.push(nextNode)
              if (nextNode.children?.length) {
                optionsList.value.push(nextNode.children)
              }
            } else {
              nextNode = nextNode.children.find(
                (node) => node[props.onlyKey] == item
              )
              if (nextNode.children?.length) {
                optionsList.value.push(nextNode.children)
              }
              selected.value.push(nextNode)
            }
          })
        }
      })
    }
    watch(
      [() => props.modelValue],
      () => {
        init()
      },
      {
        deep: true,
        immediate: true,
      }
    )

    const initOptions = () => {
      optionsList.value = [props.options]
    }

    const handleItemClick = (item, level) => {
      selected.value = selected.value.slice(0, level)
      selected.value[level] = item

      if (item.children && item.children.length) {
        optionsList.value = optionsList.value.slice(0, level + 1)
        optionsList.value.push(item.children)
      } else {
        optionsList.value = optionsList.value.slice(0, level + 1)

        emit(
          'update:modelValue',
          selected.value.map((item) => item[props.onlyKey])
        )
        isPanelVisible.value = false
      }
    }

    const isActive = (item, level) => {
      if (!selected.value[level]) {
        return false
      }
      return selected.value[level][props.onlyKey] === item[props.onlyKey]
    }

    const togglePanel = () => {
      // 回显
      if (selected.value.length) {
        showSelectedValue()
        isPanelVisible.value = !isPanelVisible.value
        setTimeout(updateDropdownPosition, 0)
        return
      }

      if (props.modelValue) {
        console.log(selected.value.length, 'selected.value.length')

        console.log(props.modelValue, 'props.modelValue')
      }

      isPanelVisible.value = !isPanelVisible.value
      if (isPanelVisible.value) {
        initOptions()
        setTimeout(updateDropdownPosition, 0)
      }
    }

    // 回显
    const showSelectedValue = () => {
      const selectedValue = selected.value.map((item) => item[props.onlyKey])
      optionsList.value.forEach((items, level) => {
        items.forEach((item) => {
          if (selectedValue[level] === item[props.onlyKey]) {
            selected.value[level] = item
          }
        })
      })
    }

    const closePanel = () => {
      isPanelVisible.value = false
    }

    return {
      isPanelVisible,
      optionsList,
      selected,
      selectedLabel,
      handleItemClick,
      isActive,
      togglePanel,
      closePanel,
      containerRef,
      dropdownStyle,
      // 导出动画钩子
      beforeEnter,
      enter,
      afterEnter,
      beforeLeave,
      leave,
      afterLeave,
    }
  },
}
</script>

<style lang="scss">
/* 注意：移除scoped，因为面板被传送到body */
.cascader-wrapper {
  display: flex;
  flex-direction: column;
  width: fit-content;
  min-width: 160px;
}

.cascader-container {
  position: relative;
  display: flex;
  flex-direction: column;
}

.cascader-dialog {
  font-size: var(--text-12);
  border-radius: 4px !important;
}

.cascader-input,
.cascader-dialog {
  display: flex;
  align-items: center;
  min-height: 26px;
  background: #262626;
  border: 0.5px solid transparent;
  border: 1px solid #565656;
  border-radius: 12px;

  &.active,
  &:hover {
    border: 1px solid var(--primary-color);
  }

  input {
    width: 100%;
    height: 26px !important;
    padding: 0 12px;
    color: #fff;
    cursor: pointer;
    background: #262626;
    border: none;
    border-radius: 12px;
    outline: none;

    &::placeholder {
      color: #8e8e8e;
      opacity: 1; /* 确保颜色完全显示 */
    }
  }
  // transition: all 0.3s;
  // box-shadow: 0 0 0 0.5px #565656;
  // position: relative; // 使z-index生效
  // z-index: 99999999999; // 提升层级

  // &.active {
  //   box-shadow: 0 0 0 0.5px $primaryColor;
  // }

  // &:hover {
  //   box-shadow: 0 0 0 0.5px $primaryColor;
  // }
}

.arrow {
  padding: 0 12px;
  font-size: var(--text-12);
  color: #c0c4cc;
  transition: transform 0.3s;
}

.arrow.is-reverse {
  transform: rotate(180deg);
}

.cascader-dropdown {
  z-index: 99999999999999 !important;
  overflow: hidden;
  background: rgb(27 27 27 / 70%) !important;
  backdrop-filter: blur(5px) !important;
  border: 1px solid #565656;
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}

.cascader-panel {
  display: flex;
  flex-direction: row;
}

.cascader-menu {
  min-width: 160px;
  max-height: 300px;
  padding: 0;
  margin: 0;
  overflow-y: auto;
  list-style: none;
  border-right: 1px solid #565656;
  // background: #262626;
}

.cascader-menu:last-child {
  border-right: none;
}

.cascader-menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 20px;
  padding-right: 5px;
  line-height: 1.5;
  color: #fff;
  cursor: pointer;
}

.cascader-menu-item:hover {
  background: #262626;
}

/* 滚动条样式 */
.cascader-menu::-webkit-scrollbar {
  width: 0 !important;
}

.cascader-menu-item.is-active {
  font-weight: bold;
  color: var(--primary-color);
  background: #262626;
}

.arrow-right {
  font-size: var(--text-10);
  color: #c0c4cc;
}

.cascader-menu::-webkit-scrollbar-thumb {
  background: #c0c4cc;
  border-radius: 3px;
}

.cascader-menu::-webkit-scrollbar-track {
  background: #262626;
}

.ql-picker-item {
  height: 40px;
  overflow: hidden;
  line-height: 20px;

  &::after {
    display: table;
    clear: both;
    content: '';
  }
}
</style>
