<template>
  <Dialog
    v-model:visible="_visible"
    :title="getTitle()"
    :width="isMobile ? '100%' : '40%'"
    :fullscreen="isMobile"
    append-to-body
    modal-class="user-select-modal"
  >
    <div
      class="user-select-container"
      :class="{ 'user-select-container-mobile': isMobile }"
    >
      <!-- 组织架构 -->
      <div class="user-select-component" :class="{ 'w-full': isMobile }">
        <!-- 搜索栏 -->
        <div class="search-input-container">
          <Input
            v-model="searchValue"
            placeholder="搜索用户"
            :prefix-icon="Search"
            clearable
            @input="handleSearch"
            class="search-input"
          />
        </div>

        <!-- 面包屑导航 -->
        <div
          class="breadcrumb-container user-select-modal-breadcrumb"
          v-if="breadcrumbs.length > 0"
        >
          <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item
              v-for="(crumb, index) in breadcrumbs"
              :key="index"
              @click="handleBreadcrumbClick(index + 1)"
            >
              {{ crumb.label }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div v-if="breadcrumbs.length < 1" class="user-select-modal-breadcrumb">
          <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item @click="handleBreadcrumbClick(0)">
              公司
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <!-- 搜索结果或当前级别的项目 -->
        <div class="options-container options-container-mobile">
          <div v-if="isSearching" class="h-full">
            <h4 class="search-title">搜索结果：</h4>
            <div
              v-if="searchResults.length > 0"
              class="options-grid search-results"
              :class="{ 'mobile-options-grid': isMobile }"
              ref="searchResultsRef"
            >
              <el-checkbox-group
                v-model="selectedValues"
                :disabled="Boolean(disabled)"
              >
                <div
                  v-for="(item, index) in searchResults"
                  :key="index"
                  class="option-item"
                >
                  <div
                    class="option-content"
                    :class="{
                      'user-option': !item.children && !item.children?.length,
                    }"
                  >
                    {{ item }}
                    <Checkbox
                      :label="item.value"
                      :disabled="
                        (defaultUser && defaultUser.includes(item.value)) ||
                        Boolean(disabled)
                      "
                      @change="(val: any) => handleCheckboxChange(val, item)"
                    >
                      <div class="user-info">
                        <div class="user-picture">
                          <Avatar
                            :size="36"
                            :src="item.key"
                            :label="item.label"
                            v-if="!item.children"
                          />
                        </div>
                        <div class="user-name">
                          <div class="name" :class="{ dept: item.children }">
                            {{ item.label }}
                          </div>
                          <div class="position" v-if="!item.children">
                            {{ item.position || '无' }}
                          </div>
                        </div>
                      </div>
                    </Checkbox>
                  </div>
                </div>
              </el-checkbox-group>
            </div>
            <div v-else class="no-results">未找到匹配结果</div>
          </div>
          <div
            v-else
            class="options-grid"
            :class="{ 'main-options-grid': breadcrumbs.length < 1 }"
            ref="mainOptionsRef"
          >
            <el-checkbox-group
              v-model="selectedValues"
              :disabled="Boolean(disabled)"
            >
              <div
                v-for="(item, index) in currentLevel"
                :key="index"
                class="option-item"
              >
                <div class="w-8 text-[#f00]">
                  {{ defaultUser }}
                </div>
                <div class="w-8 text-[#f00]">
                  {{ item.value }}
                </div>
                <div class="w-8 text-[#f00]">
                  {{ isParentDisabled(item) }}
                </div>
                <div
                  class="option-content"
                  :class="{
                    'user-option': !item.children && !item.children?.length,
                  }"
                >
                  <Checkbox
                    :label="item.value"
                    :value="item.value"
                    :indeterminate="isIndeterminate(item)"
                    :disabled="
                      (defaultUser && defaultUser.includes(item.value)) ||
                      isParentDisabled(item)
                    "
                    @change="(val: any) => handleCheckboxChange(val, item)"
                  >
                    <div class="user-info">
                      <div class="user-picture">
                        <Avatar
                          :size="36"
                          :src="item.key"
                          :label="item.label"
                          v-if="!item.children"
                        />
                      </div>
                      <div class="user-name">
                        <div class="name" :class="{ dept: item.children }">
                          {{ item.label }}
                        </div>
                        <div class="position" v-if="!item.children">
                          {{ item.position || '无' }}
                        </div>
                      </div>
                    </div>
                  </Checkbox>

                  <div
                    class="level-btn"
                    v-if="item.children && item.children.length > 0"
                  >
                    <svg-icon
                      icon-class="下级"
                      size="16px"
                      color="var(--icon-primary)"
                    />
                    <Button
                      @click="handleItemClick(item)"
                      link
                      class="next-level-btn"
                    >
                      下级
                    </Button>
                  </div>
                </div>
              </div>
            </el-checkbox-group>
          </div>
        </div>
      </div>

      <!-- 已选用户 -->
      <div class="selected-users-container" v-if="!isMobile">
        <div class="selected-items">
          <h4 class="selected-title">
            已选择{{ getCheckedTitle() }}
            {{ getUserLength ? `(${getUserLength})` : '' }}：
          </h4>
          <div class="tags-container">
            <span v-for="(item, index) in displayedSelectedItems" :key="index">
              <Tag
                :closable="showClose(item)"
                @close="removeSelected(item)"
                class="selected-tag"
              >
                {{ item.label }}
              </Tag>
            </span>
          </div>
        </div>
      </div>

      <!-- 手机端 底部 -->
      <div class="user-select-check-footer" v-if="isMobile">
        <div class="select-check" @click="showDrawer = true">
          <div class="select-check-info">
            已选择:
            <span>{{ getUserLength }} 人</span>
          </div>
          <div class="user-name-info">
            <span>{{ getSelectedInfo() }}</span>
          </div>
        </div>
        <Button type="primary" @click="confirm">确定</Button>
      </div>

      <Drawer
        direction="btt"
        v-model:model-value="showDrawer"
        class="drawer-user-select"
        size="80%"
      >
        <template #header>
          <div class="drawer-header">
            <span>已选择</span>
            <span>{{ getUserLength }} 人</span>
          </div>
        </template>
        <div class="drawer-user-list">
          <div
            v-for="(item, index) in displayedSelectedItems"
            :key="index"
            class="user-item"
          >
            <div class="user-info">
              <Avatar
                :size="36"
                :src="item.key"
                :label="item.label"
                v-if="!item.children"
              />
              <div class="user-name">
                <div class="name">{{ item.label }}</div>
                <div class="position" v-if="!item.children">
                  {{ item.position || '无' }}
                </div>
              </div>
            </div>
            <Button
              size="small"
              @click="removeSelected(item)"
              v-if="
                !disabled && defaultUser && !defaultUser.includes(item.value)
              "
            >
              移除
            </Button>
          </div>
        </div>
      </Drawer>
    </div>

    <template #footer>
      <div v-if="!isMobile">
        <Button @click="_visible = false" size="small">关闭</Button>
        <Button type="primary" @click="confirm" size="small" v-if="showConfirm">
          确定
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ArrowRight, Search } from '@element-plus/icons-vue'
import Avatar from '@oa/components/Avatar.vue'
import PinyinMatch from 'pinyin-match'

import { computed, onMounted, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'

import Button from '../Button/index.vue'
import Checkbox from '../Checkbox/index.vue'
import Dialog from '../Dialog/index.vue'
import Drawer from '../Drawer/index.vue'
import Input from '../Input/index.vue'
import Tag from '../Tag/index.vue'

const props = defineProps<{
  visible: boolean
  options: any[]
  // 是否是手机端
  isMobile: boolean
  modelValue: any
  disabled?: boolean
  defaultUser?: string[]
  /**
   * 如果为true，
   * 则在勾选部门的时候，如果当前部门是全选状态，不再显示已选择用户（selectedItems）的具体人名，只显示部门名称；
   * 如果部门是半选状态，则不显示该部门，只显示已选择的当前部门下的用户的具体人名；
   * 如果部门是未选状态，则既不显示该部门，也不显示已选择的当前部门下的用户的具体人名；
   * eg: 如果部门1是全选，部门2是半选，部门3是未选，则显示部门1的部门名称+部门2的已选用户（不显示部门2名称）
   */
  showDepartment?: boolean
  showConfirm?: boolean
  userDialogTitle?: string
}>()

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'update:modelValue', modelValue: any): void
  (
    e: 'get-selected-items',
    items: {
      userIds: string[]
      departmentIds: string[]
      sum: number
    }
  ): void
  (e: 'confirm', modelValue: any): void
  // 发送用户对象的事件
  (e: 'update:selected-users', users: any[]): void
}>()

// 添加初始化标志
const isInitializing = ref(false)

const _visible = ref(props.visible)
const showDrawer = ref(false)

watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    isSearching.value = false
    searchResults.value = []
  }
})

onMounted(() => {
  initSelectedItems()
})

watch([() => props.visible], () => {
  if (props.visible) {
    selectedItems.value = []
    selectedValues.value = []
    searchValue.value = ''
    initSelectedItems()
  }

  _visible.value = props.visible
})

const showClose = (item: any) => {
  if (props.disabled) {
    return false
  }

  if (props.defaultUser) {
    return !props.defaultUser.includes(item.value)
  }

  return true
}

const confirm = () => {
  if (Array.isArray(props.modelValue)) {
    emit(
      'confirm',
      selectedItems.value
        .filter((item) => !item.children)
        .map((item) => item.value)
    )
  } else if (typeof props.modelValue === 'string' || !props.modelValue) {
    emit('confirm', selectedItems.value[0]?.value)
  } else {
    emit('confirm', selectedItems.value)
  }
  _visible.value = false
}

const getUserLength = computed(() => {
  // 始终返回实际选择的用户数量（不包括部门）
  return selectedItems.value.filter((item) => !item.children).length
})

// 判断部门是否全选状态
const isDepartmentFullySelected = (department: any) => {
  if (!department.children || department.children.length === 0) return false

  const allChildValues = getAllChildValues(department).filter(
    (val) => val !== department.value
  )
  return allChildValues.every((val) => selectedValues.value?.includes(val))
}

// 判断部门是否半选状态
const isDepartmentPartiallySelected = (department: any) => {
  if (!department.children || department.children.length === 0) return false

  const allChildValues = getAllChildValues(department).filter(
    (val) => val !== department.value
  )
  const selectedChildCount = allChildValues.filter((val) =>
    selectedValues.value?.includes(val)
  ).length

  return selectedChildCount > 0 && selectedChildCount < allChildValues.length
}

// 获取部门下已选择的用户
const getSelectedUsersInDepartment = (department: any) => {
  if (!department.children || department.children.length === 0) return []

  const allChildItems = getAllChildItems(department).filter(
    (item) => item.value !== department.value
  )
  return allChildItems.filter((item) =>
    selectedValues.value?.includes(item.value)
  )
}

// 根据showDepartment属性计算要显示的已选择项
const displayedSelectedItems = computed(() => {
  if (!props.showDepartment) {
    // 如果showDepartment为false或undefined，只显示用户，不显示部门
    return selectedItems.value.filter((item) => !item.children)
  }

  // 如果showDepartment为true，按照特殊规则显示
  const result: any[] = []
  const processedDepartments = new Set<string>()
  const processedUsers = new Set<string>()

  // 首先处理所有部门
  const departments = selectedItems.value.filter(
    (item) => item.children && item.children.length > 0
  )

  for (const department of departments) {
    if (processedDepartments.has(department.value)) continue

    if (isDepartmentFullySelected(department)) {
      // 全选状态：只显示部门名称
      result.push(department)
      processedDepartments.add(department.value)

      // 标记该部门下的所有用户为已处理
      const allChildItems = getAllChildItems(department).filter(
        (item) => item.value !== department.value
      )
      allChildItems.forEach((item) => processedUsers.add(item.value))
    } else if (isDepartmentPartiallySelected(department)) {
      // 半选状态：只显示该部门下已选择的用户
      const selectedUsers = getSelectedUsersInDepartment(department)
      result.push(...selectedUsers)
      processedDepartments.add(department.value)

      // 标记这些用户为已处理
      selectedUsers.forEach((user) => processedUsers.add(user.value))
    }
    // 未选状态：什么都不显示
  }

  // 然后处理剩余的用户（不属于任何已处理部门的用户）
  const remainingUsers = selectedItems.value.filter(
    (item) => !item.children && !processedUsers.has(item.value)
  )
  result.push(...remainingUsers)

  return result
})

const initSelectedItems = () => {
  isInitializing.value = true // 设置初始化标志

  selectedItems.value = []

  if (!props.modelValue) {
    selectedItems.value = []
    isInitializing.value = false // 重置初始化标志
    return
  }

  if (Array.isArray(props.modelValue)) {
    props.modelValue.forEach((item) => {
      if (typeof item === 'string') {
        selectedValues.value.push(item)
        handleCheckboxChange(true, findPathByValue(props.options, item))
      } else if (typeof item === 'object' && item.value) {
        selectedValues.value.push(item.value)
        handleCheckboxChange(true, findPathByValue(props.options, item.value))
      } else {
        throw new Error('用户 类型错误')
      }
    })
  } else {
    if (typeof props.modelValue === 'string') {
      selectedValues.value.push(props.modelValue)
      handleCheckboxChange(
        true,
        findPathByValue(props.options, props.modelValue)
      )
    } else if (typeof props.modelValue === 'object' && props.modelValue.value) {
      selectedValues.value.push(props.modelValue.value)
      handleCheckboxChange(
        true,
        findPathByValue(props.options, props.modelValue.value)
      )
    } else {
      throw new Error('用户 类型错误')
    }
  }

  // 初始化完成后重置标志
  setTimeout(() => {
    isInitializing.value = false
  }, 0)
}

const isParentDisabled = (item: any): boolean => {
  if (typeof props.modelValue === 'string') {
    return item.children && item.children.length > 0
  }
  return false
}

const deepUser = (data: any[], userList: any[]) => {
  data.forEach((item) => {
    if (item.children && item.children.length) {
      deepUser(item.children, userList)
    } else {
      userList.push(item)
    }
  })
}

const _options = computed(() => {
  const userList: any[] = []
  deepUser(props.options, userList)
  return userList
})

// 原始数据
const testOptions = ref<any[]>([])
// 当前显示的级别数据
const currentLevel = ref<any[]>([])
// 面包屑导航
const breadcrumbs = ref<any[]>([])
// 搜索值
const searchValue = ref('')
// 搜索结果
const searchResults = ref<any[]>([])
// 是否正在搜索
const isSearching = ref(false)
// 已选择的值
const selectedValues = ref<any[]>([])
// 已选择的项目对象
const selectedItems = ref<any[]>([])

watch(
  [() => selectedItems.value],
  () => {
    const _selectedItems = displayedSelectedItems.value

    // 只有非初始化状态才发送用户对象事件
    if (!isInitializing.value) {
      emit('update:selected-users', _selectedItems)
    }

    if (Array.isArray(props.modelValue)) {
      if (props.showDepartment) {
        emit(
          'update:modelValue',
          _selectedItems.map((item) => item.value)
        )
      } else {
        emit(
          'update:modelValue',
          _selectedItems
            .filter((item) => !item.children)
            .map((item) => item.value)
        )
      }
    } else if (typeof props.modelValue === 'string' || !props.modelValue) {
      emit('update:modelValue', _selectedItems[0]?.value || '')
    } else {
      emit('update:modelValue', _selectedItems)
    }
    // 如果showDepartment为true，则获取部门和用户列表
    if (props.showDepartment) {
      const userIds: string[] = []
      const departmentIds: string[] = []
      _selectedItems.forEach((item) => {
        if (item.children) {
          departmentIds.push(item.value)
        } else {
          userIds.push(item.value)
        }
      })
      emit('get-selected-items', {
        userIds: userIds,
        departmentIds: departmentIds,
        sum: getUserLength.value,
      })
    }
  },
  {
    deep: true,
  }
)

// 递归获取所有子节点的值
const getAllChildValues = (node: any) => {
  const values = []
  if (!node.children || node.children.length === 0) {
    return [node.value]
  }

  values.push(node.value)
  node.children.forEach((child: any) => {
    values.push(...getAllChildValues(child))
  })

  return values
}

const getTitle = () => {
  return props.userDialogTitle && props.userDialogTitle.includes('请选择')
    ? props.userDialogTitle || '用户'
    : '请选择' + (props.userDialogTitle || '用户')
}

const getCheckedTitle = () => {
  let title = ''
  if (props.userDialogTitle && props.userDialogTitle.includes('请选择')) {
    title = props.userDialogTitle.replace('请选择', '')
  } else {
    title = props.userDialogTitle || '用户'
  }
  return title
}

// 递归获取所有子节点对象
const getAllChildItems = (node: any) => {
  const items: any[] = []
  if (!node.children || node.children.length === 0) {
    return [node]
  }

  node.children.forEach((child: any) => {
    items.push(...getAllChildItems(child))
  })

  return items
}

// 递归查找节点的所有子节点
const findChildrenValues = (item: any) => {
  let childValues: any[] = []

  if (item.children && item.children.length > 0) {
    item.children.forEach((child: any) => {
      childValues.push(child.value)
      childValues = [...childValues, ...findChildrenValues(child)]
    })
  }

  return childValues
}

// 递归查找节点的父节点
const findParentNode = (
  items: any[],
  childValue: string,
  path: any[] = []
): any => {
  for (const item of items) {
    if (item.value === childValue) {
      return path.length > 0 ? path[path.length - 1] : null
    }

    if (item.children && item.children.length > 0) {
      const found = findParentNode(item.children, childValue, [...path, item])
      if (found) return found
    }
  }

  return null
}

// 判断节点是否半选状态
const isIndeterminate = (item: any) => {
  if (!item.children || item.children.length === 0) return false

  const childValues = getAllChildValues(item).filter(
    (val: any) => val !== item.value
  )
  const selectedChildCount = childValues.filter((val: any) =>
    selectedValues.value?.includes(val)
  ).length

  return selectedChildCount > 0 && selectedChildCount < childValues.length
}

// 点击项目进入下一级
const handleItemClick = (item: any) => {
  if (item.children && item.children.length > 0) {
    if (!breadcrumbs.value.length) {
      breadcrumbs.value.push(
        ...[
          {
            label: '公司',
            value: '公司',
            items: currentLevel.value,
          },
          { label: item.label, value: item.value, items: item.children },
        ]
      )
    } else {
      breadcrumbs.value = [
        ...breadcrumbs.value,
        { label: item.label, value: item.value, items: item.children },
      ]
    }
    currentLevel.value = item.children
  }
}
const searchResultsRef = ref()
const mainOptionsRef = ref()
watch([() => breadcrumbs.value], () => {
  if (searchResultsRef.value) {
    searchResultsRef.value.scrollTo(0, 0)
  }
  if (mainOptionsRef.value) {
    mainOptionsRef.value.scrollTo(0, 0)
  }
})

// 点击面包屑导航
const handleBreadcrumbClick = (index: any) => {
  if (index == breadcrumbs.value.length) {
    return
  }

  if (index === 0) {
    // 如果点击的是第一级，则回到初始状态
    breadcrumbs.value = []
    currentLevel.value = testOptions.value
  } else {
    // 否则回到指定级别
    const newBreadcrumbs = breadcrumbs.value.slice(0, index)
    currentLevel.value = breadcrumbs.value[index - 1].items
    breadcrumbs.value = newBreadcrumbs
  }
}

// 递归搜索函数
const searchInOptions = (items: any, term: any): any => {
  let results = []

  for (const item of items) {
    if (PinyinMatch.match(item.label, term) && !item.children) {
      results.push(item)
    }

    if (item.children && item.children.length > 0) {
      const childResults: any = searchInOptions(item.children, term)
      results = [...results, ...childResults]
    }
  }

  // 基于 value 字段去重
  const uniqueResults = new Map()
  results.forEach((item) => {
    uniqueResults.set(item.value, item)
  })

  return Array.from(uniqueResults.values())
}

// 处理搜索
const handleSearch = () => {
  if (!searchValue.value || searchValue.value.trim() === '') {
    isSearching.value = false
    searchResults.value = []
  } else {
    const results = searchInOptions(testOptions.value, searchValue.value)
    searchResults.value = results
    isSearching.value = true
  }
}

// 处理复选框变化
const handleCheckboxChange = (val: any, item: any) => {
  if (!item) {
    return
  }
  // 如果modelValue是字符串或者没有modelValue，则默认单选
  if (typeof props.modelValue === 'string' || !props.modelValue) {
    selectedItems.value = [item]
    selectedValues.value = [item.value]
    return
  }

  if (selectedValues.value?.includes(item.value)) {
    // 添加到已选项
    if (!selectedItems.value.some((i) => i.value === item.value)) {
      selectedItems.value.push(item)
    }

    // 如果有子节点，全选子节点
    if (item.children && item.children.length > 0) {
      const childValues = findChildrenValues(item)
      const childItems = getAllChildItems(item).filter(
        (child) => child.value !== item.value
      )

      // 添加所有子节点的值到selectedValues
      childValues.forEach((value) => {
        if (!selectedValues.value?.includes(value)) {
          selectedValues.value?.push(value)
        }
      })

      // 添加所有子节点对象到selectedItems
      childItems.forEach((childItem) => {
        if (!selectedItems.value.some((i) => i.value === childItem.value)) {
          selectedItems.value.push(childItem)
        }
      })
    }
  } else {
    // 从已选项中移除
    const index = selectedItems.value.findIndex((i) => i.value === item.value)
    if (index !== -1) {
      selectedItems.value.splice(index, 1)
    }

    // 如果有子节点，取消选择所有子节点
    if (item.children && item.children.length > 0) {
      const childValues = findChildrenValues(item)

      // 从selectedValues中移除所有子节点的值
      selectedValues.value = selectedValues.value?.filter(
        (value) => !childValues.includes(value)
      )

      // 从selectedItems中移除所有子节点对象
      selectedItems.value = selectedItems.value.filter(
        (selectedItem) => !childValues.includes(selectedItem.value)
      )
    }
  }

  // 检查父节点状态
  updateParentState(item)
}

// 更新父节点的状态
const updateParentState = (item: any) => {
  const parent = findParentNode(testOptions.value, item.value)
  if (!parent) return

  const childValues = parent.children.map((child: any) => child.value)
  const allChildrenSelected = childValues.every((val: any) =>
    selectedValues.value?.includes(val)
  )
  const anyChildSelected = childValues.some((val: any) =>
    selectedValues.value?.includes(val)
  )

  // 移除父节点
  const parentIndex = selectedValues.value?.indexOf(parent.value)
  if (parentIndex !== -1) {
    selectedValues.value?.splice(parentIndex, 1)
    const itemIndex = selectedItems.value.findIndex(
      (i) => i.value === parent.value
    )
    if (itemIndex !== -1) {
      selectedItems.value.splice(itemIndex, 1)
    }
  }

  // 如果所有子节点都被选中，选中父节点
  if (allChildrenSelected) {
    selectedValues.value?.push(parent.value)
    if (!selectedItems.value.some((i) => i.value === parent.value)) {
      selectedItems.value.push(parent)
    }
  }

  // 递归检查更高级别的父节点
  updateParentState(parent)
}

// 移除已选项
const removeSelected = (item: any) => {
  const index = selectedValues.value?.indexOf(item.value)
  if (index !== -1) {
    selectedValues.value?.splice(index, 1)
  }

  // 从selectedItems中移除
  const itemIndex = selectedItems.value.findIndex((i) => i.value === item.value)
  if (itemIndex !== -1) {
    selectedItems.value.splice(itemIndex, 1)
  }

  // 如果有子节点，取消选择所有子节点
  if (item.children && item.children.length > 0) {
    const childValues = findChildrenValues(item)

    // 从selectedValues中移除所有子节点的值
    selectedValues.value = selectedValues.value?.filter(
      (value) => !childValues.includes(value)
    )

    // 从selectedItems中移除所有子节点对象
    selectedItems.value = selectedItems.value.filter(
      (selectedItem) => !childValues.includes(selectedItem.value)
    )
  }

  // 更新父节点状态
  updateParentState(item)
}

const loadOptions = async () => {
  try {
    // 这里假设我们已经有了options数据
    const optionsData = props.options
    testOptions.value = optionsData
    currentLevel.value = optionsData
  } catch (error) {
    console.error('Error loading options:', error)
  }
}

const getSelectedInfo = () => {
  const names = displayedSelectedItems.value.map((item) => item.label).join(',')

  if (names.length > 20) {
    return names.slice(0, 20) + '...'
  }

  return names
}

/**
 * 根据value值查找节点路径
 * @param {Object|Array} data - 数据源
 * @param {String} targetValue - 要查找的目标value值
 * @return {Array} - 从根节点到目标节点的路径（使用label属性）
 */
function findPathByValue(data: any, targetValue: string) {
  // 用于存储结果路径
  const result: string[] = []

  // 递归查找函数
  function dfs(node: any, path: string[]) {
    // 如果当前节点为空，直接返回false
    if (!node) return false

    // 如果是数组，遍历每个元素
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        if (dfs(node[i], [...path])) return true
      }
      return false
    }

    // 将当前节点的label添加到路径中
    const currentPath = [...path, node]

    // 如果找到目标值，复制路径到结果中并返回true
    if (node.value === targetValue) {
      result.push(...currentPath)
      return true
    }

    // 如果有children属性，递归查找
    if (node.children && node.children.length > 0) {
      for (let i = 0; i < node.children.length; i++) {
        if (dfs(node.children[i], currentPath)) {
          return true
        }
      }
    }

    return false
  }

  // 开始搜索
  dfs(data, [])
  return result[result.length - 1]
}

onMounted(() => {
  loadOptions()
})

watch([() => props.options], () => {
  if (props.options) {
    loadOptions()
  }
})

defineExpose({
  getUserLength,
  displayedSelectedItems: displayedSelectedItems.value,
})
</script>

<style lang="scss">
.user-select-modal {
  .el-dialog {
    padding: 15px !important;
    background-color: var(--bg-page);
  }
  .el-dialog__header {
    display: block !important;
  }

  .el-dialog__body {
    height: 40vh !important;

    .el-input__wrapper {
      box-shadow: none !important;
      border: 1px solid var(--border-dark) !important;
    }
  }

  .user-select-container {
    position: relative;
    height: 40vh;
    overflow: hidden;
    display: flex;
    width: 100%;
    gap: 1rem;

    &.user-select-container-mobile {
      flex-direction: column;
      height: calc(100vh - 100px - 30px);

      .user-select-component {
        height: 100%;
        width: 100%;

        .options-container,
        .options-grid,
        .main-options-grid {
          height: 100%;
        }

        .options-container-mobile {
          height: calc(100% - 80px);
        }

        .options-grid {
          padding-bottom: 50px;
        }
      }
    }

    .user-select-component {
      width: 50%;
    }

    :deep(.el-select) {
      height: 100%;
    }

    .breadcrumb-container {
      line-height: 1;
    }

    .cascader-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
      border-radius: 4px;
    }

    .search-input {
      margin-bottom: 15px;
    }

    .selected-users-container {
      width: 50%;
    }

    .selected-items {
      margin-bottom: 15px;
      height: 40vh;
      user-select: none;

      .selected-title {
        margin-bottom: 10px;
      }

      .tags-container {
        overflow-y: auto;
        padding: 10px;
        height: calc(100% - 34px);
        border-radius: 8px;
        background-color: var(--bg-page);
      }
    }

    .selected-tag {
      margin-right: 5px;
      margin-bottom: 5px;
    }

    .options-container {
      margin-top: 15px;
      border-radius: 4px;
      overflow: hidden;
    }

    .search-title {
      margin-bottom: 10px;
    }

    .options-grid {
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      border-radius: 4px;
      height: 31vh;
      overflow-y: auto;
      user-select: none;

      &.main-options-grid {
        height: 31vh;
      }

      &.search-results {
        width: 100%;
        height: 26.7vh;

        .el-checkbox-group {
          gap: 1px;
          width: 100%;
          overflow-y: auto !important;

          .el-checkbox {
            flex: 1;
            width: 100%;
          }
        }

        .option-item {
          height: auto !important;
        }
      }

      &.mobile-options-grid {
        height: calc(100vh - 200px) !important;
      }
    }

    .option-item {
      width: 100%;
      margin-bottom: 1px;
      background-color: transparent !important;
      box-shadow: 0 1px 1px rgba(0, 0, 0, 0.05);
    }

    .option-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 48px;
      padding: 0 8px;

      :deep(.el-checkbox) {
        height: 48px;

        .el-checkbox__label {
          height: 48px;
        }

        .dept {
          height: 48px;
          line-height: 48px;
        }
      }

      &.user-option {
        &:hover {
          background-color: color-mix(
            in srgb,
            var(--primary-color) 10%,
            transparent
          );
        }
        .el-checkbox {
          flex: 1;
          height: 100%;
        }
        .user-info {
          display: flex;
          align-items: center;
          gap: 5px;
          height: 48px;

          .user-picture {
            height: 36px;
          }

          .user-name {
            margin-left: 8px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            height: 34px;

            .name {
              font-size: 14px;
            }
            .position {
              font-size: 12px;
              color: var(--text-placeholder);
            }
          }
        }
      }

      .level-btn {
        margin-left: 20px;
        display: flex;
        justify-content: end;
        align-items: center;
      }
    }

    .next-level-btn {
      margin-left: 5px;
    }

    .no-results {
      text-align: center;
      padding: 20px;
      color: #909399;
    }

    .current-path {
      margin-top: 15px;
      font-size: 12px;
      color: #909399;
    }

    /* 使元素可点击 */
    .el-breadcrumb__item {
      cursor: pointer;
    }
  }

  .user-select-check-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 70px;
    background-color: var(--fill-dark);
    z-index: 1000;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    padding-top: 0;

    .select-check {
      padding: 10px;
      flex: 1;
    }

    .select-check-info {
      color: var(--primary-color);
    }

    .user-name-info {
      color: var(--text-placeholder);
      font-size: var(--text-12);
    }
  }

  .drawer-user-select {
    .el-drawer__header {
      margin-bottom: 0;
      padding-bottom: 16px;
    }
    .drawer-user-list {
      .user-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid var(--form-label);

        .user-info {
          display: flex;
          align-items: center;
          gap: 5px;
          height: 48px;

          .user-name {
            margin-left: 8px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            height: 40px;
            line-height: 20px;

            .name {
              font-size: 14px;
            }
            .position {
              font-size: 12px;
              color: var(--text-placeholder);
            }
          }
        }
      }
    }
  }

  .el-checkbox-group {
    border-radius: 4px;
    overflow: hidden;
  }

  /* 面包屑外层容器 - 极简设计 */
}

.user-select-modal-breadcrumb {
  .el-breadcrumb {
    position: relative;
    display: flex;
    align-items: center;
    height: 20px;

    .el-breadcrumb__item {
      position: relative;
      height: 20px;
      background-color: var(--border-dark);
      margin-right: 15px;
      padding: 0 15px;
      font-size: 12px;
      cursor: pointer;
      border-top-left-radius: 4px;
      border-bottom-left-radius: 4px;

      &:hover {
        background-color: color-mix(
          in srgb,
          var(--primary-color) 20%,
          transparent
        );
        .el-breadcrumb__inner {
          color: var(--text-primary);
        }
        &::after {
          border-left: 8px solid
            color-mix(in srgb, var(--primary-color) 20%, transparent);
        }
      }

      &::after {
        content: '';
        position: absolute;
        right: -8px;
        top: 0;
        width: 0;
        height: 20px;
        border-top: 9px solid transparent;
        border-bottom: 9px solid transparent;
        border-left: 8px solid var(--border-dark);
        z-index: 1;
      }

      &:last-child {
        background-color: color-mix(
          in srgb,
          var(--primary-color) 20%,
          transparent
        );

        border-top-right-radius: 4px;
        border-bottom-right-radius: 4px;
        .el-breadcrumb__inner {
          color: var(--text-primary);
        }

        &::after {
          display: none;
        }
      }
    }

    .el-breadcrumb__separator {
      display: none;
    }
  }
}
</style>
