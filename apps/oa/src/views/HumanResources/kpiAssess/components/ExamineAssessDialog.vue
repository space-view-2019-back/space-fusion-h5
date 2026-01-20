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
        <div class="mt-[12px] rounded-[10px] bg-(--fill-base) p-[20px]">
          <div class="flex flex-wrap items-center gap-[12px]">
            <div class="flex w-[30%] items-center">
              <div
                class="flex w-[100px] items-center text-sm font-bold text-(--text-primary)"
              >
                被考核人：
              </div>
              <div class="text-sm text-(--text-primary)">
                {{ detail.userDetailVo.nickname }}
              </div>
            </div>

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
                {{ KpiInd.deptListMap[detail.userDetailVo.deptId]?.deptName }}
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

        <div class="mt-[12px] w-full overflow-hidden rounded-[10px]">
          <PerformanceFillingTable
            class="w-full"
            :rawData="tableData"
            :status="Number(status)"
            :showType="props.showType"
            ref="performanceFillingTableRef"
            @score-change="handleScoreChangeCount"
          />
          <div class="flex justify-end bg-(--fill-dark) p-[10px]">
            <div
              class="flex items-center"
              v-if="detail.userKpiVo && detail.userKpiVo.score"
            >
              <span>得分：</span>
              <el-popover
                class="box-item"
                title=""
                content=""
                placement="left"
                width="800"
              >
                <template #default>
                  <vxe-table border :data="scoreStandard" align="center">
                    <vxe-column field="gradeName" title="考核等级名称" />
                    <vxe-column field="minScore" title="分值范围">
                      <template #default="{ row }">
                        <div class="flex items-center justify-center">
                          <div>{{ row.minScore }}</div>
                          <div>-</div>
                          <div>{{ row.maxScore }}</div>
                        </div>
                      </template>
                    </vxe-column>
                    <vxe-column field="description" title="说明" />
                  </vxe-table>
                </template>
                <template #reference>
                  <span
                    class="flex h-[15px] w-[15px] items-center justify-center rounded-full border text-xs"
                  >
                    ?
                  </span>
                </template>
              </el-popover>
              <InputNumber
                v-model="detail.userKpiVo.score"
                size="small"
                style="width: 50px"
                :min="0"
                class="mx-[10px]"
                :controls="false"
                :disabled="true"
              />

              <span>评级：</span>
              <Tag :type="getTagType(detail.userKpiVo.level)">
                {{ detail.userKpiVo.level }}
              </Tag>
            </div>
          </div>
        </div>

        <!-- 评估列表 -->
        <div
          class="mt-[20px] rounded-[10px] bg-(--fill-base) p-[20px]"
          v-for="(item, index) in detail.userKpiDetailPreviousList"
          :key="item.id"
        >
          <!-- 评分 -->
          <div class="flex w-full justify-between">
            <div class="w-[100px] font-bold text-(--text-primary)">
              {{ leaderCommentEnum[item.kpiProcessNodeType] }}
            </div>

            <div class="w-[100px] font-bold text-(--text-primary)">
              <InputNumber
                v-if="index == 0"
                v-model="userScore"
                size="small"
                style="width: 100px"
                :min="0"
                :controls="false"
                :disabled="true"
              />
              <InputNumber
                v-else
                v-model="item.score"
                size="small"
                style="width: 100px"
                :min="0"
                :controls="false"
                :disabled="true"
              />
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
        <div
          class="absolute right-[10px] bottom-[10px] mt-[20px]"
          v-if="props.showType != 'view'"
        >
          <div
            class="flex justify-end"
            v-if="
              status != KpiStatus['已评估'] &&
              status != KpiStatus['归档'] &&
              status != KpiStatus['待复核'] &&
              status != KpiStatus['待被评人确认'] &&
              status != KpiStatus['被评人有异议']
            "
          >
            <Button type="warning" size="small" @click="handleSubmit('1')">
              存为草稿
            </Button>
            <Button type="primary" size="small" @click="handleSubmit('2')">
              提交
            </Button>
          </div>
          <div
            class="flex justify-end"
            v-if="
              status != KpiStatus['归档'] &&
              status != KpiStatus['初始化'] &&
              status != KpiStatus['草稿'] &&
              status != KpiStatus['待复核'] &&
              status != KpiStatus['待被评人确认'] &&
              status != KpiStatus['被评人有异议']
            "
          >
            <Button type="danger" size="small" @click="handleWithdraw">
              撤回
            </Button>
          </div>

          <div
            class="flex justify-end"
            v-if="
              (status == KpiStatus['待复核'] ||
                status == KpiStatus['被评人有异议']) &&
              whetherCommentSelf == 3
            "
          >
            <Button type="primary" size="small" @click="handleReview">
              复核
            </Button>
          </div>

          <div
            class="flex justify-end"
            v-if="
              status == KpiStatus['待被评人确认'] && whetherCommentSelf == 4
            "
          >
            <Button type="primary" size="small" @click="handleConfirm">
              确认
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

    <Dialog
      v-model:visible="reviewDialogVisible"
      append-to-body
      title="提交复核"
      width="40%"
    >
      <SubmitReviewForm
        ref="submitReviewFormRef"
        :dataId="detail.id"
        :scoreStandard="scoreStandard"
      />

      <template #footer>
        <div>
          <Button size="small" @click="reviewDialogVisible = false">
            取消
          </Button>
          <Button type="primary" size="small" @click="handleReviewConfirm">
            确定
          </Button>
        </div>
      </template>
    </Dialog>

    <Dialog
      v-model:visible="confirmDialogVisible"
      append-to-body
      title="提交确认"
      width="40%"
    >
      <ConfirmKpiForm ref="confirmKpiFormRef" :dataId="detail.id" />

      <template #footer>
        <div>
          <Button size="small" @click="confirmDialogVisible = false">
            取消
          </Button>
          <Button type="primary" size="small" @click="handleConfirmConfirm">
            确定
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { uploadFileApi } from '@common/api/sat-basic/file'
import { Search } from '@element-plus/icons-vue'
import { getLevelDictListApi } from '@oa/api/exam'
import type { SubmitKpiUserApiData } from '@oa/api/kpiInd'
import {
  getScoreStandardApi,
  submitKpiUserApi,
  withdrawKpiUserApi,
} from '@oa/api/kpiInd'
import { useAppStore, useKpiIndStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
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

import { SvgIcon } from '@monorepo/svgIcon'
import {
  BaseDialog,
  Button,
  ConfirmDialog,
  Dialog,
  Input,
  InputNumber,
  Tag,
  UploadList,
} from '@monorepo/ui'

import { KpiStatus } from '../config'
import ConfirmKpiForm from './ConfirmKpiForm.vue'
// import { scoreConfig, scoreMergeCells } from '../config/index'
import PerformanceFillingTable from './PerformanceFillingTable.vue'
import SubmitReviewForm from './SubmitReviewForm.vue'

const app = useAppStore()
const user = useUserStore()

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
    showType?: 'view' | 'edit'
    whetherCommentSelf: number
  }>(),
  {
    showType: 'edit',
    whetherCommentSelf: 1,
  }
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

// 领导评估
const leaderCommentEnum = ref<{ [key: string]: string }>({
  '0': '员工自评',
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

const scoreStandard = ref<any[]>([])
const getScoreStandard = async () => {
  const res = await getScoreStandardApi(detail.value.id)
  if (res.status) {
    // @ts-ignore
    scoreStandard.value = res.info
  }
}

const getTagType = (level: string) => {
  if (level == 'A') {
    return 'success'
  }
  if (level == 'B') {
    return 'primary'
  }
  if (level == 'C') {
    return 'info'
  }
  return 'danger'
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

const reviewDialogVisible = ref(false)
const handleReviewConfirm = () => {
  submitReviewFormRef.value?.handleSubmit(() => {
    reviewDialogVisible.value = false
    _visible.value = false
    emit('refresh')
  })
}

const confirmDialogVisible = ref(false)
const handleConfirmConfirm = () => {
  confirmKpiFormRef.value?.handleSubmit(() => {
    confirmDialogVisible.value = false
    _visible.value = false
    emit('refresh')
  })
}

const handleConfirm = () => {
  confirmDialogVisible.value = true
}

const handleReview = () => {
  reviewDialogVisible.value = true
}

const submitReviewFormRef = ref<InstanceType<typeof SubmitReviewForm>>()
const confirmKpiFormRef = ref<InstanceType<typeof ConfirmKpiForm>>()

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
    if (data.userKpiDetailVo.status == '0') {
      detail.value['userKpiDetailPreviousList'] = [
        {
          comment: '',
          attachments: [],
          fileList: [],
          kpiProcessNodeType: '0',
          kpiProcessNodeSort: data.userKpiDetailVo.kpiProcessNodeSort,
          assigneeUserId: data.userKpiDetailVo.assigneeUserId,
        },
      ]
    }
    if (
      data.userKpiDetailVo.status == '1' ||
      data.userKpiDetailVo.status == '2' ||
      data.userKpiDetailVo.status == '5'
    ) {
      detail.value['userKpiDetailPreviousList'] = [
        {
          comment: data.userKpiDetailVo.comment,
          attachments: data.userKpiDetailVo.attachments
            ? JSON.parse(data.userKpiDetailVo.attachments)
            : [],
          kpiProcessNodeType: '0',
          kpiProcessNodeSort: data.userKpiDetailVo.kpiProcessNodeSort,
          assigneeUserId: data.userKpiDetailVo.assigneeUserId,
          fileList: getFileList(data.userKpiDetailVo.attachments),
          score: data.userKpiDetailVo.score,
        },
      ]

      if (status.value == '1' && props.showType != 'view') {
        setTimeout(() => {
          handleScoreChangeCount()
        }, 300)
      }
      if (status.value == '2' || status.value == '5') {
        userScore.value = data.userKpiDetailVo.score
      }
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
    if (status.value == '0') {
      detail.value['userKpiDetailPreviousList'] = [
        {
          comment: '',
          attachments: [],
          kpiProcessNodeType: '1',
          kpiProcessNodeSort: data.userKpiDetailVo.kpiProcessNodeSort,
          assigneeUserId: data.userKpiDetailVo.assigneeUserId,
        },
        ...data.userKpiDetailHistoryVoList.map((i: any) => {
          return {
            ...i,
            fileList: getFileList(i.attachments),
          }
        }),
      ]
    }

    if (
      status.value == KpiStatus['草稿'] ||
      status.value == KpiStatus['已评估'] || // 2
      status.value == KpiStatus['归档'] || // 5
      status.value == KpiStatus['待复核'] ||
      status.value == KpiStatus['待被评人确认'] || // 7
      status.value == KpiStatus['被评人有异议'] // 8
    ) {
      detail.value['userKpiDetailPreviousList'] = [
        {
          comment: data.userKpiDetailVo.comment,
          attachments: data.userKpiDetailVo.attachments
            ? JSON.parse(data.userKpiDetailVo.attachments)
            : [],
          kpiProcessNodeType: '1',
          kpiProcessNodeSort: data.userKpiDetailVo.kpiProcessNodeSort,
          assigneeUserId: data.userKpiDetailVo.assigneeUserId,
          fileList: getFileList(data.userKpiDetailVo.attachments),
          score: data.userKpiDetailVo.score,
        },
        ...data.userKpiDetailHistoryVoList.map((i: any) => {
          return {
            ...i,
            fileList: getFileList(i.attachments),
          }
        }),
      ]
    }

    setTimeout(() => {
      xTableRef.value?.setAllTreeExpand(true)
    }, 300)
  } catch (error) {
    console.log(error)
  }
}

// 直属上级评估禁止编辑
const isLeaderEdit = (data: any) => {
  if (!detail.value || props.showType == 'view') {
    return true
  }

  // 判断是否是当前节点
  if (
    data.kpiProcessNodeSort == detail.value.userKpiDetailVo.kpiProcessNodeSort
  ) {
    // 判断用户是否是当前节点负责人
    return !(
      user.userInfo?.userId == data.assigneeUserId &&
      status.value != '2' &&
      status.value != '3' &&
      status.value != '5'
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

const loading = ref(false)
const performanceFillingTableRef = ref()
const handleSubmit = async (_status: '1' | '2', submitType?: 0 | 1) => {
  if (loading.value) return
  loading.value = true
  try {
    let commentWeightList: any[] = []

    if (status.value == '0' || status.value == '1' || status.value == '2') {
      const editKeys = tableData.value.titleList
        .map((item: any) => {
          if (item.children && !item.dataIndex) {
            return item.children.map((i: any) => i.dataEditableIndex)
          }
          return []
        })
        .flat()
        .filter((i) => i)

      const _tableData =
        performanceFillingTableRef.value.getTableData()?.tableData || []

      _tableData.forEach((item: any) => {
        const editItem = {
          score: 0,
          completeDescription: '',
          templatesWeightId: '',
          weightType: 1,
        }
        editKeys.forEach((key) => {
          if (item[key]) {
            const _key = key.split('editable_')[1]
            if (key.includes('score')) {
              editItem.score = item[`${_key}`] || 0
            }

            if (key.includes('desc')) {
              editItem.completeDescription = item[`${_key}`]
            }

            editItem.templatesWeightId = item.weightId
          }
        })

        if (editItem.templatesWeightId) {
          commentWeightList.push(editItem)

          // 判断分类是否存在
          const categoryIndex = commentWeightList.findIndex(
            (i) => i.templatesWeightId == item.categoryId
          )
          if (categoryIndex == -1) {
            commentWeightList.push({
              templatesWeightId: item.categoryId,
              weightType: 0,
            })
          }
        }
      })
    }

    const currentDetailPreviousList = detail.value.userKpiDetailPreviousList[0]

    const query: SubmitKpiUserApiData = {
      id: detail.value.id,
      comment: currentDetailPreviousList.comment,
      commentWeightList,
      status: _status,
      attachmentList: [],
    }

    let fileList: any[] = []
    fileList = currentDetailPreviousList?.fileList?.map((i: any) => i.raw) || []
    fileList = fileList.filter(Boolean)

    const urls = await Promise.all(
      fileList.map(async (i: any) => {
        return uploadFileApi(app.systemId, i)
      })
    )

    query.attachmentList = [
      ...urls.map((i: any) => i.info),
      ...(currentDetailPreviousList?.fileList || [])
        .filter((i: any) => i.url)
        .map((i: any) => i.url),
    ]

    if (submitType == 1) {
      query.submitType = '1'
    }

    const res = await submitKpiUserApi(query)
    if (res.status && submitType != 1) {
      ElMessage.success(_status === '1' ? '保存成功' : '提交成功')
      emit('refresh')
      _visible.value = false
    } else if (submitType == 1 && res.status) {
      userScore.value = res.info
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const handleScoreChangeCount = () => {
  handleSubmit('2', 1)
}

const tableData = ref({
  titleList: [],
  detailList: [],
  footList: [],
})

onMounted(() => {
  eventbus.$on('editIndicator', (data: any) => {
    userScore.value = 0
    detail.value = {
      ...data,
    }

    tableData.value = data.scoreTableVoByPerson
    status.value = data.userKpiDetailVo.status

    // 员工编辑节点
    if (data.userKpiDetailVo.kpiProcessNodeType == '0') {
      selfComment(data)
    }

    _visible.value = true

    // 上级评估
    if (
      data.userKpiDetailVo.kpiProcessNodeType == '1' ||
      data.userKpiDetailVo.kpiProcessNodeType == '2' ||
      data.userKpiDetailVo.kpiProcessNodeType == '3'
    ) {
      superiorComment(data)
      if (status.value == '1' && props.showType != 'view') {
        setTimeout(() => {
          handleScoreChangeCount()
        }, 300)
      }
      if (status.value == '2' || status.value == '5') {
        userScore.value = data.userKpiDetailVo.score
      }
    }

    getScoreStandard()
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editIndicator')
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
    display: none !important;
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
    background-color: var(--fill-base) !important;
    .vxe-cell--title {
      color: var(--text-primary) !important;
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
:deep(.vxe-table--border-line) {
  display: none !important;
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
