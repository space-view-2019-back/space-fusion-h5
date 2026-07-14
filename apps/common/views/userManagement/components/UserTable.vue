<template>
  <div class="user-table">
    <div class="user-search">
      <div class="user-search-form">
        <FormLabel label="昵称" labWidth="80px">
          <Input
            v-model="search.name"
            class="search-input"
            clearable
            placeholder="请输入昵称"
            size="small"
          />
        </FormLabel>

        <FormLabel label="角色">
          <SelectV2
            v-model="search.role"
            class="search-input"
            clearable
            :options="User.roleList"
            size="small"
          />
        </FormLabel>

        <FormLabel label="状态">
          <SelectV2
            placeholder="所有用户"
            v-model="search.status"
            :options="statusTypes"
            class="search-input"
            size="small"
            clearable
          />
        </FormLabel>
        <!-- <Form inline label-position="left" label-width="40px">
          <FormItem label="昵称">
          </FormItem>
          <FormItem label="角色">
          </FormItem>
          <FormItem label="状态">
    
          </FormItem>
        </Form> -->
      </div>

      <div
        class="add-user"
        @click="addUserDialog"
        v-auth="['用户编辑', useRoute()]"
      >
        <Button size="small">
          <span>
            <svg-icon
              class="add-user-icon"
              icon-class="add-user"
              size="16px"
              color="var(--icon-primary)"
            />
          </span>
          添加用户
        </Button>
      </div>
    </div>
    <vxe-table
      :data="tableData"
      :height="tableHeight"
      :loading="loading"
      :scroll-y="{ enabled: true, gt: 0, oSize: 10 }"
      :row-config="{ isHover: true, height: 48 }"
      :auto-resize="false"
      ref="Table"
      align="center"
      border="none"
      show-overflow
    >
      <vxe-column type="seq" width="50" />
      <vxe-column field="avatar" title="头像" width="80">
        <template #default="{ row }">
          <div class="avatar">
            <img
              v-if="row.avatar"
              :src="row.avatar"
              alt=""
              loading="lazy"
              class="avatar-img"
            />
          </div>
        </template>
      </vxe-column>
      <vxe-column field="mobile" title="手机号" />
      <vxe-column field="nickname" title="昵称" width="100" />
      <vxe-column field="deptId" title="部门">
        <template #default="{ row }">
          <div class="cell-center">
            <div>{{ getDeptName(row) }}</div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="position" title="职位" width="140">
        <template #default="{ row }">
          <div class="cell-center" v-if="row.position">
            <span class="tag-btn tag-btn--success">
              {{ row.position }}
            </span>
          </div>
          <div v-else class="cell-center">-</div>
        </template>
      </vxe-column>
      <vxe-column field="role" title="角色" width="80">
        <template #default="{ row }">
          <div class="cell-center">
            <div>{{ getRole(row.role) }}</div>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="source" title="来源" width="120"></vxe-column>

      <vxe-column field="api" title="启用api" width="80">
        <template #default="{ row }">
          <span v-if="row.api" class="tag-btn tag-btn--primary">是</span>
          <span v-else class="tag-btn tag-btn--info">否</span>
        </template>
      </vxe-column>

      <vxe-column field="status" title="状态">
        <template #default="{ row }">
          <span v-if="row.onLine" class="tag-btn tag-btn--success">正常</span>
          <span v-else class="tag-btn tag-btn--danger">离线</span>
        </template>
      </vxe-column>
      <vxe-column field="loginInfo" title="最后登录信息" width="200">
        <template #default="{ row }">
          <div class="cell-center" v-if="row.loginInfo">
            <div>{{ row.loginInfo.split('，')[1] }}</div>
            <div>{{ row.loginInfo.split('，')[0] }}</div>
          </div>
          <div v-else class="cell-center">-</div>
        </template>
      </vxe-column>
      <vxe-column
        field="operate"
        title="操作"
        width="320"
        :show-overflow="false"
      >
        <template #default="{ row }">
          <div class="operate-buttons">
            <span
              v-if="row.source != '公司内部'"
              v-auth="['用户编辑', useRoute()]"
              class="link-btn link-btn--primary"
              @click="editUser(row)"
            >
              编辑
            </span>
            <span
              v-auth="['查看用户权限', useRoute()]"
              class="link-btn link-btn--warning"
              @click="viewPermission(row)"
            >
              权限
            </span>
            <div
              class="status-select"
              :class="{
                normal: row.status === 1,
                disable: row.status === 0,
                danger: row.status === 2,
              }"
            >
              <SelectV2
                v-model="row.status"
                class="status"
                popper-class="status-popper"
                popper-append-to-body
                v-auth="['状态修改', useRoute()]"
                :options="statusTypes"
                @change="setStatus(row)"
                size="small"
              />
            </div>
            <span
              v-auth="['注销用户', useRoute()]"
              class="link-btn link-btn--danger"
              @click="confirmLogout(row)"
            >
              注销
            </span>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { debounce } from 'lodash-es'

import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, ElMessageBox } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, FormLabel, Input, SelectV2 } from '@monorepo/ui'

import { getUserListRES } from '../../../api/sat-basic/types/UserModelTypes'
import {
  changeUserStatusApi,
  forceLogoutApi,
  getUserList,
} from '../../../api/sat-basic/UserModel'
import { useAppStore } from '../../../store/modules/app'
import { useUserStore } from '../../../store/modules/user'
import Bus from '../../../utils/eventbus'

const loading = ref(false)

const search = reactive({
  name: '',
  role: '',
  status: '',
})

const app = useAppStore()

let timer = 0
watch(
  [() => search],
  () => {
    clearTimeout(timer)
    timer = setTimeout(async () => {
      getList()
    }, 300)
  },
  {
    deep: true,
  }
)

const statusTypes = ref([
  {
    label: '禁用',
    value: 0,
  },
  {
    label: '正常',
    value: 1,
  },

  {
    label: '风险',
    value: 2,
  },
])

const User = useUserStore()

const tableHeight = ref<number>()
const getHeight = () => {
  const height = document.querySelector('.user-table')?.clientHeight
  if (!height) {
    return setTimeout(() => {
      getHeight()
    }, 100)
  }
  tableHeight.value = height - 57
}

const Table = ref()

watch(
  [() => app.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)

onMounted(() => {
  getHeight()
  getList()
})

const addUserDialog = () => {
  Bus.$emit('openAddUserDialog', {
    type: 'add',
    visible: true,
  })
}

const getRole = (role: string) => {
  return User.roleList.find((i) => i.value == role)?.label || '--'
}

watch([() => User.currentDept], () => {
  getList()
})

const getList = async () => {
  if (loading.value) {
    return
  }

  loading.value = true

  try {
    const res = await getUserList({
      // @ts-ignore
      role: search.role || null,
      // @ts-ignore
      status: search.status,
      queryKey: search.name,
      deptId: search.name ? '' : User.currentDept,
    })

    tableData.value = res.info
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const setStatus = async (row: any) => {
  const res = await changeUserStatusApi(row.id, row.status)
  if (res.status) {
    getList()
    ElMessage.success('修改成功')
  }
}

const editUser = (row: any) => {
  Bus.$emit('openAddUserDialog', {
    type: 'edit',
    data: row,
  })
}

const viewPermission = (row: any) => {
  Bus.$emit('openUserPermissionDialog', {
    userId: row.id,
    nickname: row.nickname,
  })
}

/**
 * 注销用户（使用 ElMessageBox 替代 Popconfirm，避免每行挂载重组件）
 */
const confirmLogout = (row: any) => {
  ElMessageBox.confirm(`确定要注销【${row.nickname}】吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const res = await forceLogoutApi(row.id)
    if (res.status) {
      getList()
      ElMessage.success('注销成功')
    }
  })
}

/**
 * 获取部门名称
 */
const getDeptName = (row: any) => {
  console.log(row.deptList, 'row.deptList')

  if (Array.isArray(row.deptList)) {
    return row.deptList.join('-')
  }
}

onMounted(() => {
  Bus.$on('refreshUserList', () => {
    getList()
  })
})

onBeforeUnmount(() => {
  Bus.$off('refreshUserList')
})

const tableData = ref<getUserListRES[]>([])
</script>

<style scoped lang="scss">
.user-table {
  width: calc(100% - 240px);
  height: 100%;
  border-radius: 1rem;
  overflow: hidden;
}

:deep(.vxe-header--row) {
  .vxe-header--column {
    border-bottom: 1px solid var(--border-dark);
  }
}

:deep(.vxe-cell) {
  font-size: var(--text-12);
}

.user-search {
  position: relative;
  z-index: 999;
  padding: 12px;
  background-color: var(--fill-dark);
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
  display: flex;
  align-items: center;
  height: 48px;
  justify-content: space-between;

  :deep(.el-form-item) {
    margin-bottom: 0;
  }

  .user-search-form {
    display: flex;
    align-items: center;
    gap: 12px;

    :deep(.el-select__wrapper) {
      min-height: 26px;
    }
  }
}

.search-input {
  width: 224px !important; // 相当于 w-56 (56 * 4px = 224px)
}

:deep(.user-name-input) {
  width: 160px;
  height: 28px;
  font-size: var(--text-12);
  border-radius: 12px;

  --p-inputtext-focus-border-color: var(--icon-disabled);
}

:deep(.offline) {
  color: var(--icon-disabled);
  border: 1px solid var(--icon-disabled);
}

.icon-text-button {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 10px;
}

.avatar-img {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
}

.cell-center {
  text-align: center;
}

.operate-buttons {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.status-select {
  width: 75px;
}

.permission-btn {
  margin-left: 0 !important;
}

/* 轻量实体按钮 — 替代 Button 组件，纯 CSS 实现 */
.link-btn {
  display: inline-block;
  padding: 4px 12px;
  font-size: 12px;
  border-radius: 4px;
  line-height: 1.5;
  white-space: nowrap;
  cursor: pointer;
  transition: opacity 0.15s;

  &:hover {
    opacity: 0.8;
  }

  &--primary {
    color: #fff;
    background-color: var(--el-color-primary);
  }

  &--warning {
    color: #fff;
    background-color: var(--el-color-warning);
  }

  &--danger {
    color: #fff;
    background-color: var(--el-color-danger);
  }
}

/* 轻量标签按钮 — 替代 Button 展示型组件 */
.tag-btn {
  display: inline-block;
  padding: 2px 8px;
  font-size: 12px;
  border-radius: 4px;
  line-height: 1.5;
  white-space: nowrap;

  &--primary {
    color: #fff;
    background-color: var(--el-color-primary);
  }

  &--success {
    color: #fff;
    background-color: var(--el-color-success);
  }

  &--info {
    color: #fff;
    background-color: var(--el-color-info);
  }

  &--warning {
    color: #fff;
    background-color: var(--el-color-warning);
  }

  &--danger {
    color: #fff;
    background-color: var(--el-color-danger);
  }
}

.normal {
  .el-select {
    background-color: var(--success-color);
    border-radius: 4px;

    :deep(.el-select__wrapper) {
      background-color: var(--success-color);
    }

    :deep(.el-select__wrapper) {
      box-shadow: none;

      .el-select__selected-item {
        color: #fff;
      }
    }
  }
}

.disable {
  .el-select {
    background-color: var(--text-regular);
    border-radius: 4px;

    :deep(.el-select__wrapper) {
      box-shadow: none;
      background-color: var(--text-regular);

      .el-select__selected-item {
        color: #fff;
      }
    }
  }
}

.danger {
  .el-select {
    background-color: var(--error-color);
    border-radius: 4px;

    :deep(.el-select__wrapper) {
      background-color: var(--error-color);
      box-shadow: none;

      .el-select__selected-item {
        color: #fff;
      }
    }
  }
}

:deep(.vxe-body--column) {
  .vxe-cell {
    overflow: visible !important;
  }
}

:deep(.status) {
  .el-popper {
    width: 100px;
  }
}

:deep(.status-popper) {
  .el-select-dropdown,
  .el-select-dropdown__list {
    width: 98px !important;
  }

  .el-select-dropdown__item {
    width: 100px !important;

    &:hover {
      background-color: var(--form-label) !important;
    }
  }
}
</style>
