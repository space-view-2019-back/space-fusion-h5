<template>
  <div
    class="relative cursor-pointer rounded-xl border border-[#232227] bg-[#232227] p-3 hover:border-[#565656]"
  >
    <!-- 蒙版 -->
    <div
      class="absolute top-0 left-0 z-10 h-full w-full"
      @click="queryTeamMember"
    ></div>
    <!--头部 -->
    <div class="flex h-8 items-center justify-between">
      <div class="inline-flex h-full items-center">
        <svg-icon icon-class="project" size="12px" color="#e7eff9" />
        <span class="ml-2 text-[#e7eff9]">{{ listItem.name }}</span>
      </div>
      <div class="inline-flex h-full items-center gap-0.5">
        <Button
          v-auth="['编辑', useRoute()]"
          class="relative z-20 !p-1"
          text
          size="small"
          @click="edit"
        >
          <svg-icon icon-class="edit" size="14px" color="#e7eff9" />
        </Button>
        <!-- 右上角删除 -->
        <Popconfirm title="确认删除?" @confirm="removeProject">
          <template #reference>
            <Button
              class="relative z-20 !p-1"
              v-auth="['删除', useRoute()]"
              text
              size="small"
            >
              <svg-icon icon-class="remove" size="14px" color="#ff7e78" />
            </Button>
          </template>
        </Popconfirm>
      </div>
    </div>

    <!-- 中间 -->
    <div class="my-1 mb-2 flex flex-wrap gap-1">
      <Tag
        type="primary"
        hit
        v-for="item in getSatelliteList(listItem.satelliteList)"
        :key="item"
      >
        {{ item }}
      </Tag>
    </div>
    <!-- 分割线 -->
    <div class="divide h-px bg-[#414141]"></div>
    <!-- 底部 -->
    <div class="mt-1 flex h-6 items-center justify-between">
      <span class="text-[#8e8e8e]">管理员</span>
      <img :src="avater" class="h-6 w-6" alt="" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { PropType } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Popconfirm, Tag } from '@monorepo/ui'
import { eventbus } from '@monorepo/utils'

import TeamAPI from '@/api/sat-basic/TeamModel'
import {
  AssignTypeEnum,
  PageTypeEnum,
  PermissionTypeEnum,
  ProjectItem,
  QueryPermission,
} from '@/api/sat-basic/types/TeamModelTypes'
import avater from '@/assets/images/avatar.png'
import { useAppStore, useProject } from '@/store'

const props = defineProps({
  listItem: {
    type: Object as PropType<ProjectItem>,
    default: () => {},
  },
})

/**
 * 删除项目
 */
const removeProject = async () => {
  const { status } = await TeamAPI.remove(props.listItem.id)
  if (status) {
    ElMessage.success('删除成功')
    eventbus.$emit('updateProjectList')
  }
}

const project = useProject()
const appStore = useAppStore()

const getSatelliteList = (value: string[]) => {
  const idNameMaps: Record<string, string> = {}
  appStore.satelliteGroupCascader.forEach((e) => {
    if (e.children) {
      e.children.forEach((item) => {
        idNameMaps[item.id] = item.label
      })
    }
  })
  return value.map((item) => idNameMaps[item] || '未知星')
}

const queryTeamMember = () => {
  project.setCurrentGroup(props.listItem)
  project.setPageType(PageTypeEnum.DETAIL)
}

const edit = async () => {
  project.setCurrentGroup(props.listItem)
  project.setPageType(PageTypeEnum.TAB)
  project.setCurrentTab('1')
}

const queryPermission = async (permissionType: PermissionTypeEnum) => {
  const project = props.listItem
  const data = {
    satelliteId: '1825710509185740800',
    satelliteIds: ['1825710509185740800'],
    teamId: project.id,
    assignType: AssignTypeEnum.ProjectGroup,
    permissionType,
  } as QueryPermission
  const { status, info } = await TeamAPI.queryPermission(data)
  if (status) {
    console.log(info)
  }
}

const remove = () => {
  console.log('remove')
}
</script>

<style lang="scss" scoped>
.divide {
  box-shadow:
    0 4px 4px rgb(0 0 0 / 25%),
    0 -0.5px 0.7px #130d0d;
}
</style>
