<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="classify-dialog relative"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ detail?.examinePlanVo?.name }}
          </div>
        </div>
      </template>
      <div
        class="mt-[12px] h-[calc(100%-40px)]"
        ref="container"
        v-if="detail && detail.userDetailVo"
      >
        <div class="mt-[12px]">
          <div class="flex flex-wrap items-center gap-[12px]">
            <div class="flex w-[30%] items-center">
              <div
                class="flex w-[100px] items-center text-sm font-bold text-(--text-primary)"
              >
                职位：
              </div>
              <div class="text-sm text-(--text-primary)">
                {{ detail.userDetailVo.position }}
              </div>
            </div>

            <div class="flex w-[30%] items-center">
              <div
                class="flex w-[100px] items-center text-sm font-bold text-(--text-primary)"
              >
                部门：
              </div>
              <div class="text-sm text-(--text-primary)">
                {{ detail.userDetailVo.department }}
              </div>
            </div>

            <div class="flex w-[30%] items-center">
              <div class="text-sm font-bold text-(--text-primary)">
                <div class="flex w-[100px] items-center">计划名称：</div>
              </div>
              <div class="text-sm text-(--text-primary)">
                {{ detail.examinePlanVo.name }}
              </div>
            </div>

            <div class="flex w-[30%] items-center">
              <div class="text-sm font-bold text-(--text-primary)">
                <div class="flex w-[100px] items-center">考核期：</div>
              </div>
              <div class="text-sm text-(--text-primary)">
                {{ detail.examinePlanVo.period }}
              </div>
            </div>

            <div class="flex w-[30%] items-center">
              <div class="text-sm font-bold text-(--text-primary)">
                <div class="flex w-[100px] items-center">评估起止日期：</div>
              </div>
              <div class="text-sm text-(--text-primary)">
                {{ detail.examinePlanVo.commentStartDate }} -
                {{ detail.examinePlanVo.commentEndDate }}
              </div>
            </div>
          </div>
        </div>

        <div class="mt-[12px] w-full">
          <PerformanceFillingTable class="w-full" />
        </div>
        <!-- 考核评估 -->
        <!-- <div class="mt-[12px]">
          <vxe-table
            ref="xTableRef"
            show-overflow
            :height="height - 400"
            :data="classifyList"
            border="none"
            align="center"
            :tree-config="{
              childrenField: 'children',
            }"
            :row-config="{ keyField: 'id', isCurrent: true, isHover: true }"
            :edit-config="{ trigger: 'click', mode: 'row' }"
            :row-style="rowStyle"
          >
            <vxe-column
              field="name"
              title="指标名称"
              align="left"
              tree-node
              width="300"
            >
              <template #default="{ row }">
                <div
                  class="flex items-center text-(--text-primary)"
                  v-if="row.level < 2"
                >
                  <div class="font-bold" v-if="row.name">{{ row.name }}</div>
                </div>

                <div v-else>
                  <div>{{ row.name }}</div>
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="weight"
              title="指标权重%"
              align="center"
              width="150"
            >
              <template #default="{ row }">
                <div>
                  <Tag size="small" type="primary" effect="plain">
                    {{ row.weight }}
                  </Tag>
                </div>
              </template>
            </vxe-column>

            <vxe-column field="description" title="指标说明" align="left" />

            <vxe-column field="score" title="员工评分" align="center">
              <template #default="{ row }">
                <div v-if="row.level > 1">
                  <InputNumber
                    v-model="row.score"
                    size="small"
                    style="width: 100px"
                    :min="0"
                    :max="100"
                    :controls="false"
                    :disabled="isDisabled"
                    @change="handleScoreChange"
                  />
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="score"
              title="上级领导评分"
              align="center"
              v-if="detail.userKpiDetailVo.kpiProcessNodeType == '1'"
            >
              <template #default="{ row }">
                <div v-if="row.level > 1">
                  <InputNumber
                    v-model="row.leaderScore"
                    size="small"
                    style="width: 100px"
                    :min="0"
                    :max="100"
                    :controls="false"
                    :disabled="!leaderEditScore()"
                    @change="handleScoreChange"
                  />
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="completeDescription"
              title="完成情况"
              align="left"
              width="500"
            >
              <template #default="{ row }">
                <div v-if="row.level > 1">
                  <Input
                    v-model="row.completeDescription"
                    size="small"
                    type="textarea"
                    :autosize="{ minRows: 1, maxRows: 10 }"
                    :disabled="isDisabled"
                  />
                </div>
              </template>
            </vxe-column>
          </vxe-table>

          <div class="flex justify-end bg-(--fill-dark) p-[10px]">
            <div>
              得分：
              <InputNumber
                v-model="userScore"
                size="small"
                style="width: 100px"
                :min="0"
                :controls="false"
                :disabled="true"
              />
            </div>
          </div>
        </div> -->

        <!-- 评估列表 -->
        <div
          class="mt-[20px] rounded-[10px] bg-(--fill-base) p-[20px]"
          v-for="item in detail.userKpiDetailPreviousList"
          :key="item.id"
        >
          <!-- 评分 -->
          <div class="flex w-full justify-between">
            <div class="w-[100px] text-base font-bold text-(--text-primary)">
              {{ leaderCommentEnum[item.kpiProcessNodeType] }}
            </div>
          </div>

          <div class="mt-[20px] flex text-sm text-(--text-primary)">
            <div class="w-[100px] text-sm font-bold text-(--text-primary)">
              评语：
            </div>
            <Input
              v-model="item.comment"
              type="textarea"
              show-word-limit
              :autosize="{ minRows: 4, maxRows: 20 }"
              :disabled="isLeaderEdit(item)"
            />
          </div>

          <!-- 附件 -->
          <div class="mt-[20px]">
            <div class="flex">
              <div class="w-[90px] text-sm font-bold text-(--text-primary)">
                附件：
              </div>
              <div class="flex-1 text-sm text-(--text-primary)">
                <UploadList
                  v-model:file-list="item.fileList"
                  tip="请上传docx/excel/pdf文件"
                  :disabled="isLeaderEdit(item)"
                  v-if="!isLeaderEdit(item)"
                />

                <div
                  v-else
                  class="upload-list mt-[10px] max-h-[200px] min-h-[30px] overflow-y-auto"
                >
                  <div
                    v-for="i in item.fileList"
                    :key="i.uid"
                    class="mb-[10px]"
                  >
                    <el-alert
                      title=""
                      effect="dark"
                      type="info"
                      class="file-alert"
                      :closable="false"
                    >
                      <div class="flex items-center">
                        <div class="flex-1 text-sm">
                          {{ i.name }}
                        </div>
                        <Button
                          type="info"
                          size="small"
                          text
                          class="!ml-[5px] !p-[6px]"
                          @click="downloadFile(i)"
                        >
                          <svg-icon
                            icon-class="down"
                            size="14"
                            color="var(--icon-primary)"
                          />
                        </Button>
                      </div>
                    </el-alert>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 按钮 -->
        <div class="absolute right-[10px] bottom-[10px] mt-[20px]">
          <div class="flex justify-end" v-if="status != '2'">
            <Button type="warning" size="small" @click="handleSubmit('1')">
              存为草稿
            </Button>
            <Button type="primary" size="small" @click="handleSubmit('2')">
              提交
            </Button>
          </div>
          <div class="flex justify-end" v-else>
            <Button type="danger" size="small" @click="handleWithdraw">
              撤回
            </Button>
          </div>
        </div>
      </div>
    </BaseDialog>

    <ConfirmDialog
      v-model:visible="withdrawDialogVisible"
      :confirm-text="`确定`"
      :title="`确定撤回吗？`"
      :confirm-type="`danger`"
      @confirm="withdraw"
      :loading="loading"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import type { VxeTablePropTypes } from 'vxe-table'

import {
  computed,
  defineEmits,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  BaseDialog,
  Button,
  Checkbox,
  ConfirmDialog,
  CustomFormItem,
  Form,
  Input,
  InputNumber,
  Tag,
  UploadList,
} from '@monorepo/ui'

import { getLevelDictListApi } from '@/api/exam'
import type {
  LeaderSubmitKpiUserModel,
  SubmitKpiUserApiData,
} from '@/api/kpiInd'
import {
  leaderSubmitKpiUserApi,
  submitKpiUserApi,
  withdrawKpiUserApi,
} from '@/api/kpiInd'
import { uploadFileApi } from '@/api/sat-basic/file'
import { useAppStore } from '@/store/modules/app'
import { useKpiIndStore } from '@/store/modules/kpiInd'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import PerformanceFillingTable from './PerformanceFillingTable.vue'

const app = useAppStore()
const user = useUserStore()

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

// 领导评估
const leaderCommentEnum = ref<{ [key: string]: string }>({
  '0': '自评',
  '1': '上级领导评估',
  '2': '部门领导评估',
})

const KpiInd = useKpiIndStore()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  if (!props.visible) {
    resetForm()
  } else {
    getKpiCategory()
  }
})

const form = ref<any>({
  id: '',
  totalComment: '',
  fileList: [],
})

const resetForm = () => {
  form.value = {
    id: '',
    totalComment: '',
    fileList: [],
  }
}

const downloadFile = (item: any) => {
  const a = document.createElement('a')
  a.href = item.url
  a.download = item.name
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    document.body.removeChild(a)
  }, 100)
}

const getFileList = (str: string): any[] => {
  if (str && str.includes('[')) {
    return JSON.parse(str)
      .map((i: any) => {
        return {
          name: getLastPartAfterUnderscore(i),
          uid: random8Digit(),
          url: i,
        }
      })
      .filter((i: any) => i.name)
  }

  return []
}

// 获取KPI分类
const getKpiCategory = async () => {
  const res = await getLevelDictListApi(2)
  if (!res.info) {
    return
  }
  KpiInd.setKpiClassifyList(res.info)
}

const classifyList = ref([])
const rowStyle: VxeTablePropTypes.RowStyle<any> = ({ row }) => {
  if (!row.level || row.level < 2) {
    return {
      backgroundColor: 'var(--fill-darker)',
      color: 'var(--text-primary)',
    }
  }
}

const detail = ref<any>()
const xTableRef = ref()

const userScore = ref(0)

// 计算总评分
const handleScoreChange = () => {
  let total = 0
  classifyList.value.forEach((item: any) => {
    if (item.children && Array.isArray(item.children)) {
      // 分类权重
      const weight = item.weight
      // 分类总分
      let classifyScore = 0

      // 子节点评分
      item.children.forEach((i: any) => {
        if (i.weight) {
          classifyScore += i.weight * 0.01 * i.score
        } else {
          classifyScore += i.score / item.children.length
        }
      })

      if (weight) {
        total += weight * 0.01 * classifyScore
      }
    }
  })

  const totalWeight = classifyList.value.reduce((acc: number, item: any) => {
    return acc + item.weight
  }, 0)

  userScore.value = Math.round((total / totalWeight) * 100)
  console.log(userScore.value, 'total----')
}

const setClassifyList = (data: any) => {
  const _classifyList = data.map((item: any) => {
    return {
      ...item,
      level: 1,
      weight: item.weightValue,
      children: item.indicatorTemplatesWeightVoList?.map((child: any) => {
        let score = 0
        let completeDescription = ''
        if (status.value == '1') {
          score = child.userKpiDetailIndicatorCommentVo?.score
          completeDescription =
            child.userKpiDetailIndicatorCommentVo?.completeDescription
        }

        return {
          ...child,
          level: 2,
          weight: child.weightValue,
          score,
          completeDescription,
        }
      }),
    }
  })
  classifyList.value = _classifyList
}

const setSnapshotList = (data: any) => {
  const _classifyList = data.map((item: any) => {
    return {
      ...item,
      level: 1,
      weight: item.weightValue,
      name: item.busWeightName,
      description: item.busWeightDescription,
      children: item.indicatorTemplatesWeightSnapshotVoList?.map(
        (child: any) => {
          let score = 0
          let completeDescription = ''
          if (status.value == '2') {
            score = child.userKpiDetailIndicatorCommentVo?.score
            completeDescription =
              child.userKpiDetailIndicatorCommentVo?.completeDescription
          }

          return {
            ...child,
            level: 2,
            name: child.busWeightName,
            description: child.busWeightDescription,
            weight: child.weightValue,
            score,
            completeDescription,
          }
        }
      ),
    }
  })
  classifyList.value = _classifyList
}

// 绩效状态 0: 初始化 1: 草稿 2: 已评分 3: 撤回
const status = ref('0')
function getLastPartAfterUnderscore(str: string) {
  if (!str || typeof str != 'string') return ''
  const parts = str.split('_')
  const lastPart = parts.pop() // 取出最后一段
  return lastPart // 拼接下划线
}
const random8Digit = () =>
  Array.from({ length: 8 }, (_, i) =>
    i ? Math.floor(Math.random() * 10) : Math.floor(Math.random() * 9) + 1
  ).join('')

const withdrawDialogVisible = ref(false)
const handleWithdraw = () => {
  withdrawDialogVisible.value = true
}

const withdrawLoading = ref(false)
const withdraw = async () => {
  if (loading.value) return
  withdrawLoading.value = true
  const res = await withdrawKpiUserApi(detail.value.id)
  if (res.status) {
    ElMessage.success('撤回成功')
    emit('refresh')
    withdrawLoading.value = false
    withdrawDialogVisible.value = false
    _visible.value = false
  }
}

// 自评
const selfComment = (data: any) => {
  try {
    // if (status.value == '0' || status.value == '1') {
    //   setClassifyList(data.indicatorTemplatesWeightVoList)
    // }
    // if (status.value == '1') {
    //   form.value.totalComment = data.userKpiDetailVo.comment
    //   form.value.fileList = JSON.parse(data.userKpiDetailVo.attachments)
    //     .map((i: any) => {
    //       return {
    //         name: getLastPartAfterUnderscore(i),
    //         uid: random8Digit(),
    //         url: i,
    //       }
    //     })
    //     .filter((i: any) => i.name)
    // }

    if (status.value == '2') {
      // form.value.totalComment = data.userKpiDetailVo.comment
      // form.value.fileList = JSON.parse(data.userKpiDetailVo.attachments)
      //   .map((i: any) => {
      //     return {
      //       name: getLastPartAfterUnderscore(i),
      //       uid: random8Digit(),
      //       url: i,
      //     }
      //   })
      //   .filter((i: any) => i.name)
      setSnapshotList(data.indicatorTemplatesWeightSnapshotList)
    }

    setTimeout(() => {
      xTableRef.value?.setAllTreeExpand(true)
    }, 300)
  } catch (error) {
    console.log(error)
  }
}

// 上级评估
const superiorComment = (data: any) => {
  try {
    // 员工自评信息
    let userComment =
      data.userKpiDetailHistoryVoList[
        data.userKpiDetailHistoryVoList.length - 1
      ]

    // if (status.value == '0' || status.value == '1') {
    //   const __data = userComment.indicatorTemplatesWeightSnapshotList.map(
    //     (item: any) => {
    //       return {
    //         ...item,
    //         level: 1,
    //         weight: item.weightValue,
    //         name: item.busWeightName,
    //         description: item.busWeightDescription,
    //         children: item.indicatorTemplatesWeightSnapshotVoList.map(
    //           (i: any) => {
    //             return {
    //               ...i,
    //               name: i.busWeightName,
    //               description: i.busWeightDescription,
    //               level: 2,
    //               weight: i.weightValue,
    //               score: i.userKpiDetailIndicatorCommentVo.score,
    //               completeDescription:
    //                 i.userKpiDetailIndicatorCommentVo.completeDescription,
    //             }
    //           }
    //         ),
    //       }
    //     }
    //   )
    //   classifyList.value = __data
    // }

    if (status.value == '0') {
      detail.value['userKpiDetailPreviousList'] = [
        {
          ...userComment,
          fileList: getFileList(userComment.attachments),
        },
        {
          comment: '',
          attachments: [],
          kpiProcessNodeType: '1',
          kpiProcessNodeSort: data.userKpiDetailVo.kpiProcessNodeSort,
          assigneeUserId: data.userKpiDetailVo.assigneeUserId,
        },
      ]
    }

    if (status.value == '1') {
      userComment = {
        ...data,
        indicatorTemplatesWeightSnapshotList:
          data.indicatorTemplatesWeightVoList,
      }

      detail.value['userKpiDetailPreviousList'] = [
        {
          ...userComment,
          fileList: getFileList(userComment.attachments),
        },

        {
          comment: data.userKpiDetailVo.comment,
          attachments: data.userKpiDetailVo.attachments
            ? JSON.parse(data.userKpiDetailVo.attachments)
            : [],
          kpiProcessNodeType: '1',
          kpiProcessNodeSort: data.userKpiDetailVo.kpiProcessNodeSort,
          assigneeUserId: data.userKpiDetailVo.assigneeUserId,
          fileList: getFileList(data.userKpiDetailVo.attachments),
        },
      ]

      // form.value.totalComment = data.userKpiDetailVo.comment
      // form.value.fileList = JSON.parse(data.userKpiDetailVo.attachments)
      //   .map((i: any) => {
      //     return {
      //       name: getLastPartAfterUnderscore(i),
      //       uid: random8Digit(),
      //       url: i,
      //     }
      //   })
      //   .filter((i: any) => i.name)
    }

    if (status.value == '2') {
      // form.value.totalComment = data.userKpiDetailVo.comment
      // form.value.fileList = JSON.parse(data.userKpiDetailVo.attachments)
      //   .map((i: any) => {
      //     return {
      //       name: getLastPartAfterUnderscore(i),
      //       uid: random8Digit(),
      //       url: i,
      //     }
      //   })
      //   .filter((i: any) => i.name)
      // setSnapshotList(data.indicatorTemplatesWeightSnapshotList)
    }

    setTimeout(() => {
      xTableRef.value?.setAllTreeExpand(true)
    }, 300)
  } catch (error) {
    console.log(error)
  }
}

// 员工部分禁止编辑
const isDisabled = computed(() => {
  return (
    detail.value.userKpiDetailVo.status == '2' ||
    detail.value.userKpiDetailVo.kpiProcessNodeType == '1' ||
    detail.value.userKpiDetailVo.kpiProcessNodeType == '2'
  )
})

// 直属上级评估禁止编辑
const isLeaderEdit = (data: any) => {
  if (!detail.value) {
    return true
  }

  // 判断是否是当前节点
  if (
    data.kpiProcessNodeSort == detail.value.userKpiDetailVo.kpiProcessNodeSort
  ) {
    // 判断用户是否是当前节点负责人
    return !(
      user.userInfo?.userId == data.assigneeUserId &&
      data.status != '2' &&
      data.status != '3'
    )
  }

  return true
}

// 领导评分
const leaderEditScore = () => {
  const current = detail.value.userKpiDetailVo
  return (
    current.kpiProcessNodeType == '1' &&
    (current.status == '1' || current.status == '0') &&
    current.assigneeUserId == user.userInfo?.userId
  )
}

const handleLeaderSubmit = async (_status: '1' | '2') => {
  if (loading.value) return
  loading.value = true
  try {
    const currentDetailPreviousList =
      detail.value.userKpiDetailPreviousList[
        detail.value.userKpiDetailPreviousList.length - 1
      ]

    const query: LeaderSubmitKpiUserModel = {
      id: detail.value.id,
      comment: currentDetailPreviousList.comment,
      status: _status,
      attachmentList: [],
      score: currentDetailPreviousList.score,
    }

    let fileList: any[] = []
    fileList = currentDetailPreviousList.fileList.map((i: any) => i.raw)
    fileList = fileList.filter(Boolean)

    const urls = await Promise.all(
      fileList.map(async (i: any) => {
        return uploadFileApi(app.systemId, i)
      })
    )

    query.attachmentList = [
      ...urls.map((i: any) => i.info),
      ...currentDetailPreviousList.fileList
        .filter((i: any) => i.url)
        .map((i: any) => i.url),
    ]

    const res = await leaderSubmitKpiUserApi(query)

    if (res.status) {
      ElMessage.success(_status === '1' ? '保存成功' : '提交成功')
      emit('refresh')
      _visible.value = false
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const loading = ref(false)
const handleSubmit = async (_status: '1' | '2') => {
  // if (detail.value.userKpiDetailVo.kpiProcessNodeType != '0') {
  //   handleLeaderSubmit(_status)
  //   return
  // }

  if (loading.value) return
  loading.value = true
  try {
    let commentWeightList: any[] = []
    const isLeader = detail.value.userKpiDetailVo.kpiProcessNodeType == '1'

    // 员工提交
    if (status.value == '0') {
      commentWeightList = classifyList.value
        .map((item: any) => {
          if (item.children && Array.isArray(item.children)) {
            return item.children
              .map((i: any) => ({
                templatesWeightId: i.id,
                score: isLeader ? i.leaderScore : i.score,
                completeDescription: i.completeDescription,
                weightType: 1,
              }))
              .concat({
                templatesWeightId: item.id,
                weightType: 0,
              })
          }
        })
        .flat()
    }

    if (status.value == '1' || status.value == '2') {
      commentWeightList = classifyList.value
        .map((item: any) => {
          if (item.children && Array.isArray(item.children)) {
            return item.children
              .map((i: any) => ({
                id: i.userKpiDetailIndicatorCommentVo.id,
                templatesWeightId: i.id,
                score: isLeader ? i.leaderScore : i.score,
                completeDescription: i.completeDescription,
                weightType: 1,
              }))
              .concat({
                templatesWeightId: item.id,
                weightType: 0,
              })
          }
        })
        .flat()
    }

    const currentDetailPreviousList =
      detail.value.userKpiDetailPreviousList[
        detail.value.userKpiDetailPreviousList.length - 1
      ]

    const query: SubmitKpiUserApiData = {
      id: detail.value.id,
      comment: currentDetailPreviousList.comment,
      commentWeightList,
      status: _status,
      attachmentList: [],
    }

    let fileList: any[] = []
    fileList = currentDetailPreviousList.fileList.map((i: any) => i.raw)
    fileList = fileList.filter(Boolean)

    const urls = await Promise.all(
      fileList.map(async (i: any) => {
        return uploadFileApi(app.systemId, i)
      })
    )

    query.attachmentList = [
      ...urls.map((i: any) => i.info),
      ...currentDetailPreviousList.fileList
        .filter((i: any) => i.url)
        .map((i: any) => i.url),
    ]

    const res = await submitKpiUserApi(query)
    if (res.status) {
      ElMessage.success(_status === '1' ? '保存成功' : '提交成功')
      emit('refresh')
      _visible.value = false
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const tableData = ref({
  titleList: [],
  detailList: [],
  footList: [],
})

onMounted(() => {
  eventbus.$on('editIndicator', (data: any) => {
    detail.value = {
      ...data,
    }

    tableData.value = data.scoreTableVoByPerson

    // 员工编辑节点
    if (data.userKpiDetailVo.kpiProcessNodeType == '0') {
      if (data.userKpiDetailVo.status == '0') {
        detail.value['userKpiDetailPreviousList'] = [
          {
            comment: '',
            attachments: [],
            kpiProcessNodeType: '0',
            kpiProcessNodeSort: data.userKpiDetailVo.kpiProcessNodeSort,
            assigneeUserId: data.userKpiDetailVo.assigneeUserId,
          },
        ]
      }

      if (
        data.userKpiDetailVo.status == '1' ||
        data.userKpiDetailVo.status == '2'
      ) {
        detail.value['userKpiDetailPreviousList'] = [
          {
            comment: data.userKpiDetailVo.comment,
            attachments: JSON.parse(data.userKpiDetailVo.attachments),
            kpiProcessNodeType: '0',
            kpiProcessNodeSort: data.userKpiDetailVo.kpiProcessNodeSort,
            assigneeUserId: data.userKpiDetailVo.assigneeUserId,
            fileList: getFileList(data.userKpiDetailVo.attachments),
          },
        ]
      }

      selfComment(data)
    }

    status.value = data.userKpiDetailVo.status
    _visible.value = true

    // 上级评估
    if (
      data.userKpiDetailVo.kpiProcessNodeType == '1' ||
      data.userKpiDetailVo.kpiProcessNodeType == '2'
    ) {
      superiorComment(data)
    }

    handleScoreChange()
    console.log(classifyList.value, 'classifyList----')
  })
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
    // button {
    //   margin-right: 0 !important;
    // }
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.vxe-table--render-wrapper) {
  .vxe-header--column {
    background-color: var(--icon-regular) !important;
    .vxe-cell--title {
      color: var(--fill-base) !important;
    }
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}

:deep(.vxe-cell) {
  max-height: none !important;
}

:deep(.file-alert) {
  .el-alert__content {
    width: 100%;
  }
}
</style>
