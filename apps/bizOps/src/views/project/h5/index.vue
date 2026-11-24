<template>
  <div class="project-h5">
    <!-- 标题 -->
    <div class="header-status flex h-[80px] justify-between leading-[40px]">
      <!-- 当前状态 -->
      <div class="flex-1 text-center">
        <div class="label">当前状态</div>
        <div class="value flex items-center justify-center">
          <Tag :type="getStatusType(processInfo.processStatus)">
            {{ getStatus(processInfo.processStatus) }}
          </Tag>
        </div>
      </div>

      <!-- 发起人 -->
      <div class="flex-1 text-center">
        <div class="label">发起人</div>
        <div
          class="value flex items-center justify-center"
          v-if="processInfo.submitUser?.nickname"
        >
          <el-avatar
            class="mr-[5px]"
            shape="square"
            :size="20"
            :src="processInfo.submitUser.avatar"
          />
          {{ processInfo.submitUser.nickname }}
        </div>
      </div>

      <!-- 发起人部门 -->
      <div class="flex-1 text-center">
        <div class="label">发起人部门</div>
        <div class="value">{{ processInfo.submitUser?.department || '-' }}</div>
      </div>

      <!-- 流程版本号 -->
      <div class="flex-1 text-center">
        <div class="label">流程版本号</div>
        <div class="value">--</div>
      </div>
    </div>

    <!-- 内容 -->
    <div class="treat-info-container mt-[10px] min-h-[300px]">
      <!-- 标题 -->
      <div class="info-title text-center font-bold">
        项目立项申请

        <div class="info-title-icon">
          <Tag
            v-if="getOperationTypeByRowId(processInfo.obj.id) !== 0"
            :type="
              getOperationType(getOperationTypeByRowId(processInfo.obj.id)).type
            "
            size="small"
          >
            {{
              getOperationType(getOperationTypeByRowId(processInfo.obj.id)).text
            }}
          </Tag>
        </div>
      </div>

      <!-- 项目名称 -->
      <div class="form-item flex min-h-[36px] justify-between">
        <div
          class="form-label flex w-[30%] items-center justify-center text-center"
        >
          项目名称
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.projectName }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'projectName')"
          >
            {{ getDiffValue(processInfo.obj.id, 'projectName') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          项目编号
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.projectNumber }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'projectNumber')"
          >
            {{ getDiffValue(processInfo.obj.id, 'projectNumber') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          项目类型
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ formatProjectType(processInfo.obj.projectType) }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'projectType')"
          >
            {{
              formatProjectType(getDiffValue(processInfo.obj.id, 'projectType'))
            }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          业务类型
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ formatBusinessType(processInfo.obj.businessType) }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'businessType')"
          >
            {{
              formatBusinessType(
                getDiffValue(processInfo.obj.id, 'businessType')
              )
            }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          项目类型属性
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>
            {{ formatProjectTypeAttr(processInfo.obj.projectTypeAttr) }}
          </div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'projectTypeAttr')"
          >
            {{
              formatProjectTypeAttr(
                getDiffValue(processInfo.obj.id, 'projectTypeAttr')
              )
            }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          项目类别
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>
            {{ formatProjectCategory(processInfo.obj.projectCategory) }}
          </div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'projectCategory')"
          >
            {{
              formatProjectCategory(
                getDiffValue(processInfo.obj.id, 'projectCategory')
              )
            }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          项目负责人
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>
            {{ User.idNicknameMap[processInfo.obj.projectLeaderId] || '-' }}
          </div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'projectLeaderId')"
          >
            {{
              getDiffValue(processInfo.obj.id, 'projectLeaderId')
                ? User.idNicknameMap[
                    getDiffValue(processInfo.obj.id, 'projectLeaderId')!
                  ] || getDiffValue(processInfo.obj.id, 'projectLeaderId')
                : ''
            }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          承研单位
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.undertakingUnit || '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'undertakingUnit')"
          >
            {{ getDiffValue(processInfo.obj.id, 'undertakingUnit') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          经费渠道
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.fundingChannel || '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'fundingChannel')"
          >
            {{ getDiffValue(processInfo.obj.id, 'fundingChannel') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          任务来源
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ formatTaskSourceList(processInfo.obj.taskSourceList) }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'taskSourceList')"
          >
            {{
              formatTaskSourceList(
                getDiffValue(processInfo.obj.id, 'taskSourceList')
              )
            }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          经费概算(万元)
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.budgetEstimate ?? '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'budgetEstimate')"
          >
            {{ getDiffValue(processInfo.obj.id, 'budgetEstimate') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          预计总成本(万元)
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.estimatedTotalCost ?? '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'estimatedTotalCost')"
          >
            {{ getDiffValue(processInfo.obj.id, 'estimatedTotalCost') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          预留费用(万元)
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.reservedCost ?? '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'reservedCost')"
          >
            {{ getDiffValue(processInfo.obj.id, 'reservedCost') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          研制开始时间
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.devStartDate || '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'devStartDate')"
          >
            {{ getDiffValue(processInfo.obj.id, 'devStartDate') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          研制结束时间
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.devEndDate || '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'devEndDate')"
          >
            {{ getDiffValue(processInfo.obj.id, 'devEndDate') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          时长(天)
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.devDurationDays ?? '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'devDurationDays')"
          >
            {{ getDiffValue(processInfo.obj.id, 'devDurationDays') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[36px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          项目启动时间
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.startTime || '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'startTime')"
          >
            {{ getDiffValue(processInfo.obj.id, 'startTime') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[60px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          立项依据
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.establishmentBasis || '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'establishmentBasis')"
          >
            {{ getDiffValue(processInfo.obj.id, 'establishmentBasis') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[60px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          交付物
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.deliverables || '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'deliverables')"
          >
            {{ getDiffValue(processInfo.obj.id, 'deliverables') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[60px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          进度安排
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.schedulePlan || '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'schedulePlan')"
          >
            {{ getDiffValue(processInfo.obj.id, 'schedulePlan') }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[60px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          附件明细
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ formatAttachmentList(processInfo.obj.attachmentList) }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'attachmentList')"
          >
            {{
              formatAttachmentList(
                getDiffValue(processInfo.obj.id, 'attachmentList')
              )
            }}
          </div>
        </div>
      </div>

      <div class="form-item flex min-h-[60px] justify-between">
        <div class="form-label flex w-[30%] items-center justify-center">
          其他说明
        </div>
        <div
          class="form-value flex h-full flex-1 flex-col items-center justify-center overflow-y-scroll px-[10px] break-words"
        >
          <div>{{ processInfo.obj.otherNotes || '-' }}</div>
          <div
            class="text-(--text-placeholder)"
            v-if="getDiffValue(processInfo.obj.id, 'otherNotes')"
          >
            {{ getDiffValue(processInfo.obj.id, 'otherNotes') }}
          </div>
        </div>
      </div>
    </div>

    <!-- 审批进度 -->
    <div class="p-[10px]" v-if="showExamine">
      <TimeLine class="p-[10px]">
        <el-timeline-item
          v-for="(item, index) in processInfo.processNodeList"
          :key="index"
          :activity="item"
          :color="getColor(item.nodeStatus)"
        >
          <!-- 单人审批 -->
          <div v-if="item.handleInfos.length == 1" class="h-full">
            <div class="flex h-full items-center">
              <el-avatar
                shape="square"
                :size="40"
                :src="item.handleInfos[0].key || item.handleInfos[0].avatar"
              />
              <div class="ml-[10px] flex-1">
                <div class="text-(--text-regular)">
                  {{
                    item.handleInfos[0].nickname || item.handleInfos[0].label
                  }}
                  <span class="handleTime ml-[5px] text-(--text-placeholder)">
                    {{ item.handleInfos[0].handleTime }}
                  </span>
                </div>
                <div class="text-[12px] text-(--text-regular)">
                  {{ item.nodeName }}
                </div>
                <div
                  class="text-[12px] text-(--text-placeholder)"
                  v-if="item.nodeStatus === ProcessStatus.COMPLETED"
                >
                  <span class="text-(--success-color)">已同意</span>
                  <span v-if="item.handleInfos[0].description">
                    ({{ item.handleInfos[0].description }})
                  </span>
                </div>
                <div
                  class="text-[12px] text-(--text-placeholder)"
                  v-if="item.nodeStatus === ProcessStatus.REJECTED"
                >
                  <span class="text-(--error-color)">已拒绝</span>
                  <span v-if="item.handleInfos[0].description">
                    ({{ item.handleInfos[0].description }})
                  </span>
                </div>
                <div v-if="item.nodeStatus === ProcessStatus.IN_PROGRESS">
                  <span class="text-(--warning-color)">处理中</span>
                  <Button
                    @click="handleDing(item)"
                    type="primary"
                    :link="true"
                    class="mt-0 ml-[10px] !p-[0]"
                    v-if="
                      processInfo.processStatus != ProcessStatus.REVOKED &&
                      item.handleInfos[0].id != User.userInfo?.userId
                    "
                  >
                    <svg-icon icon-class="DD" size="12px" />
                    <span class="text-[12px]">催一催</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <!-- 多人审批 -->
          <div v-else-if="item.handleInfos.length > 1" class="h-full">
            <div>
              <!-- 表头 -->
              <div class="flex items-center">
                <div
                  class="mr-[10px] flex h-[40px] w-[40px] flex-wrap justify-between rounded-[4px] p-[2px]"
                  v-if="item.handleInfos.length < 5"
                >
                  <div v-for="user in item.handleInfos" :key="user.id">
                    <el-avatar
                      shape="square"
                      :size="15"
                      :src="user.key || user.avatar"
                    />
                  </div>
                </div>

                <div
                  class="mr-[10px] flex h-[40px] w-[40px] flex-wrap justify-between rounded-[4px] p-[2px]"
                  v-else
                >
                  <div>
                    <el-avatar
                      :size="15"
                      :src="
                        item.handleInfos[0].key || item.handleInfos[0].avatar
                      "
                    />
                  </div>
                  <div>
                    <el-avatar
                      :size="15"
                      :src="
                        item.handleInfos[1].key || item.handleInfos[1].avatar
                      "
                    />
                  </div>
                  <div>
                    <el-avatar
                      :size="15"
                      :src="
                        item.handleInfos[2].key || item.handleInfos[2].avatar
                      "
                    />
                  </div>
                  <div
                    class="flex h-[10px] w-[15px] items-center justify-center"
                  >
                    ...
                  </div>
                </div>

                <div>
                  <div class="text-(--text-regular)">
                    {{ item.handleInfos.length }}位参与人
                  </div>
                  <div class="text-[12px] text-(--text-regular)">
                    {{ item.nodeName }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 表体 -->
            <div class="mt-[20px] pl-[50px]">
              <div
                v-for="user in item.handleInfos"
                :key="user.id"
                class="mb-[20px] h-[40px]"
              >
                <div class="flex h-full items-center">
                  <el-avatar
                    shape="square"
                    :size="40"
                    :src="user.key || user.avatar"
                  />
                  <div class="ml-[10px] flex-1">
                    <div class="text-(--text-regular)">
                      {{ user.nickname || user.label }}

                      <span
                        class="handleTime ml-[5px] text-(--text-placeholder)"
                      >
                        {{ user.handleTime }}
                      </span>
                    </div>
                    <div class="text-[12px] text-(--text-regular)">
                      {{ user.nodeName }}
                    </div>
                    <div
                      class="text-[12px] text-(--text-placeholder)"
                      v-if="user.nodeStatus === ProcessStatus.COMPLETED"
                    >
                      <span class="text-(--success-color)">已同意</span>
                      <span v-if="user.description">
                        ({{ user.description }})
                      </span>
                    </div>
                    <div
                      class="text-[12px] text-(--text-placeholder)"
                      v-if="user.nodeStatus === ProcessStatus.REJECTED"
                    >
                      <span class="text-(--error-color)">已拒绝</span>
                      <span v-if="user.description">
                        ({{ user.description }})
                      </span>
                    </div>
                    <div v-if="user.nodeStatus === ProcessStatus.IN_PROGRESS">
                      <span class="text-(--warning-color)">处理中</span>
                      <Button
                        @click="handleDing(user)"
                        type="primary"
                        :link="true"
                        class="mt-0 ml-[10px] !p-[0]"
                        v-if="
                          processInfo.processStatus != ProcessStatus.REVOKED &&
                          user.id != User.userInfo?.userId
                        "
                      >
                        <svg-icon icon-class="DD" size="12px" />
                        <span class="text-[12px]">催一催</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 空审批 -->
          <div v-else-if="!item.handleInfos.length" class="h-full">
            <div class="flex h-full items-center">
              <div
                class="h-[40px] w-[40px] rounded-[4px] bg-(--fill-darker)"
              ></div>
              <div class="ml-[10px] flex-1">
                <div class="text-(--text-regular)">- -</div>
                <div class="text-[12px] text-(--text-regular)">
                  {{ item.nodeName }}
                </div>
              </div>
            </div>
          </div>
        </el-timeline-item>
      </TimeLine>
    </div>

    <!-- 审批 -->
    <div
      class="examine absolute right-[0] bottom-[0] left-[0] flex justify-end"
      v-if="processInfo.nodeId || showRevoke"
    >
      <div class="flex-1">
        <Button @click="handleRevoke" v-if="showRevoke" type="warning">
          撤销
        </Button>
      </div>
      <div v-if="processInfo.nodeId && showAgree">
        <Button
          @click="handleReject"
          type="danger"
          v-if="isAgree != ProcessStatus.REJECTED || !isAgree"
        >
          拒绝
        </Button>
        <Button
          @click="handleAgree"
          type="success"
          v-if="isAgree != ProcessStatus.COMPLETED || !isAgree"
        >
          同意
        </Button>

        <Button @click="handleApplyNode" type="primary" v-if="isAgree">
          提交
        </Button>
      </div>
    </div>

    <!-- 其他 -->
    <div v-if="examine && processInfo.nodeId" class="mb-[50px]" id="examine">
      <div class="form-value mb-[10px] items-center">
        <span
          class="form-value text-(--warning-color)"
          v-if="isAgree === ProcessStatus.REVOKED"
        >
          【撤销】
        </span>
        <span
          class="form-value text-(--success-color)"
          v-else-if="isAgree === ProcessStatus.COMPLETED"
        >
          【同意】
        </span>

        <span class="form-value text-(--error-color)" v-else>【拒绝】</span>
        审批意见
      </div>
      <div>
        <Input v-model="form.comment" :rows="2" type="textarea" />
      </div>
      <div class="form-text mt-[10px]">快速回复</div>
      <div class="mt-[10px]" v-auto-animate>
        <Tag
          v-for="item in useTags"
          :key="item"
          type="info"
          class="mr-[10px] mb-[10px] cursor-pointer"
          @click="handleTagClick(item)"
        >
          {{ item }}
        </Tag>
      </div>
    </div>

    <!-- 撤销弹窗 -->
    <ConfirmDialog
      v-model:visible="revokeDialogVisible"
      :title="`确定撤销【${processInfo.obj.projectName}】吗？`"
      :confirm-text="`撤销`"
      :confirm-type="`warning`"
      :loading="revokeLoading"
      :width="confirmDialogWidth"
      @confirm="handleRevokeConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import {
  applyNodeApi,
  revokeProcessApi,
  sendDingApi,
} from '@common/api/space-cloud-office-platform/documentManage'
import { PROJECT_DICT_LABELS } from '@bizOps/constants/projectEnums'
import { useCustomDictStore } from '@bizOps/store/modules/customDict'
import { useUserStore } from '@common/store'
import {
  ProcessNodeColorMap,
  ProcessStatus,
  ProcessStatusMap,
} from '@oa/views/H5/enum'

import { computed, nextTick, onBeforeMount, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, ConfirmDialog, Input, Tag, TimeLine } from '@monorepo/ui'

import {
  formatAttachmentList,
  formatBusinessType,
  formatProjectCategory,
  formatProjectType,
  formatProjectTypeAttr,
  formatTaskSourceList,
} from '../projectFieldDisplay'

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

// 操作类型映射
const OPERATION_TYPE_MAP: Record<number, { type: TagType; text: string }> = {
  0: { type: 'info', text: '无变化' },
  1: { type: 'success', text: '新增' },
  2: { type: 'primary', text: '编辑' },
  3: { type: 'danger', text: '删除' },
}

// 审批标签
const APPROVE_TAGS = ['确认', '收到', '已合适', '情况属实', '辛苦了']

// 拒绝标签
const REJECT_TAGS = [
  '材料不全',
  '资质不符',
  '违反规定',
  '格式错误',
  '风险过高',
  '内容不符',
  '预算不足',
]

// ==================== 工具函数 ====================

/**
 * 获取操作类型信息
 */
const getOperationType = (
  operationType: number
): { type: TagType; text: string } => {
  return OPERATION_TYPE_MAP[operationType] || OPERATION_TYPE_MAP[0]
}

/**
 * 根据行ID获取操作类型
 */
const getOperationTypeByRowId = (rowId: string | number): number => {
  return props.processInfo?.obj?.diffJsonData?.[rowId]?.operationType ?? 0
}

/**
 * 获取差异数据的值
 */
const getDiffValue = (
  rowId: string | number,
  field: string
): string | undefined => {
  return props.processInfo?.obj?.diffJsonData?.[rowId]?.jsonData?.[field]
}

/**
 * 获取审批结果类型
 */
const getStatusType = (status: ProcessStatus): TagType => {
  const statusTypeMap: Record<ProcessStatus, TagType> = {
    [ProcessStatus.COMPLETED]: 'success',
    [ProcessStatus.REJECTED]: 'danger',
    [ProcessStatus.IN_PROGRESS]: 'primary',
    [ProcessStatus.UN_START]: 'info',
    [ProcessStatus.REVOKED]: 'warning',
  }
  return statusTypeMap[status] || 'warning'
}

const getStatus = (status: ProcessStatus): string => {
  return ProcessStatusMap[status] || String(status)
}

const getColor = (nodeStatus: ProcessStatus): string => {
  return ProcessNodeColorMap[nodeStatus] || 'var(--el-color-info)'
}

const props = withDefaults(
  defineProps<{
    visible: boolean
    processInfo: any
    nodeId: number | string
    confirmDialogWidth?: string
    showExamine?: boolean
  }>(),
  {
    visible: false,
    processInfo: () =>
      ({
        processId: '',
        obj: {
          id: '',
          projectName: '',
          projectNumber: '',
          projectType: undefined,
          businessType: undefined,
          projectTypeAttr: undefined,
          projectCategory: undefined,
          undertakingUnit: '',
          fundingChannel: '',
          taskSourceList: [],
          budgetEstimate: undefined,
          estimatedTotalCost: undefined,
          reservedCost: undefined,
          establishmentBasis: '',
          projectLeaderId: '',
          devStartDate: '',
          devEndDate: '',
          devDurationDays: undefined,
          deliverables: '',
          schedulePlan: '',
          attachmentList: [],
          otherNotes: '',
          startTime: '',
          diffJsonData: {},
        },
        processNodeList: [],
        processStatus: ProcessStatus.UN_START,
      }) as any & { processId: string },
    confirmDialogWidth: '90%',
    nodeId: '',
    showExamine: true,
  }
)

const emit = defineEmits<{
  'update:visible': [value: boolean]
  preview: []
  applyNodeSuccess: []
  revoke: []
}>()

// ==================== Hooks ====================
const User = useUserStore()
const CustomDict = useCustomDictStore()

onBeforeMount(() => {
  User.getUserListAndMap()
  // 加载项目相关字典（回显走字典文案，未加载则回退静态枚举）
  CustomDict.loadCustomDictList(PROJECT_DICT_LABELS)
})
// ==================== 响应式数据 ====================
const _visible = ref(false)
const form = ref({ comment: '' })
const examine = ref(false)
const isAgree = ref<ProcessStatus | undefined>()
const revokeDialogVisible = ref(false)
const revokeLoading = ref(false)
const loading = ref(false)

// ==================== 计算属性 ====================
/**
 * 根据审批状态动态显示标签
 */
const useTags = computed(() => {
  return isAgree.value === ProcessStatus.REJECTED ? REJECT_TAGS : APPROVE_TAGS
})

/**
 * 是否显示撤销按钮
 */
const showRevoke = computed(() => {
  return (
    props.processInfo?.submitUser?.id === User.userInfo?.userId &&
    props.processInfo.processStatus !== ProcessStatus.REVOKED &&
    props.processInfo.processStatus !== ProcessStatus.REJECTED &&
    props.processInfo.processStatus !== ProcessStatus.COMPLETED
  )
})

/**
 * 是否显示同意按钮
 */
const showAgree = computed(() => {
  return (
    props.processInfo.processStatus !== ProcessStatus.REVOKED &&
    props.processInfo.processStatus !== ProcessStatus.REJECTED &&
    props.processInfo.processStatus !== ProcessStatus.COMPLETED
  )
})

// ==================== 监听器 ====================
watch(
  () => props.visible,
  (newVal) => {
    _visible.value = newVal
  }
)

watch(
  () => _visible.value,
  (newVal) => {
    if (!newVal) {
      form.value.comment = ''
      isAgree.value = undefined
      examine.value = false
    }
    emit('update:visible', newVal)
  }
)

watch(
  () => props.processInfo.processStatus,
  (newVal) => {
    if (newVal === ProcessStatus.COMPLETED) {
      emit('revoke')
    }
  }
)

// ==================== 业务方法 ====================
/**
 * 发送钉钉催办通知
 */
const handleDing = async (node: any) => {
  let nodeId = ''
  if (node.handleInfos) {
    nodeId = node.handleInfos[0].nodeId
  } else {
    nodeId = node.nodeId
  }
  const res = await sendDingApi(nodeId)
  if (res.status) {
    ElMessage.success('已发送钉钉通知')
  } else {
    // ElMessage.error(res.msg)
  }
}

/**
 * 点击标签添加到评论
 */
const handleTagClick = (item: string) => {
  form.value.comment += item
}

/**
 * 滚动到审批区域
 */
const scrollToExamine = () => {
  nextTick(() => {
    const scrollElement = document.querySelector('#examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  })
}

/**
 * 拒绝审批
 */
const handleReject = () => {
  isAgree.value = ProcessStatus.REJECTED
  examine.value = true
  form.value.comment = ''
  scrollToExamine()
}

/**
 * 同意审批
 */
const handleAgree = () => {
  isAgree.value = ProcessStatus.COMPLETED
  examine.value = true
  form.value.comment = ''
  scrollToExamine()
}

/**
 * 撤销流程
 */
const handleRevoke = () => {
  revokeDialogVisible.value = true
}

/**
 * 确认撤销
 */
const handleRevokeConfirm = async () => {
  try {
    revokeLoading.value = true
    const res = await revokeProcessApi(props.nodeId)
    if (res.status) {
      ElMessage.success('撤销成功')
      emit('applyNodeSuccess')
      emit('revoke')
    } else {
      // ElMessage.error(res.msg || '撤销失败')
    }
  } catch (error) {
    // ElMessage.error('撤销失败')
  } finally {
    revokeLoading.value = false
    revokeDialogVisible.value = false
  }
}

/**
 * 提交审批
 */
const handleApplyNode = async () => {
  if (!User.userInfo?.userId) {
    ElMessage.warning('用户信息异常')
    return
  }

  if (!isAgree.value) {
    ElMessage.warning('请选择审批结果')
    return
  }

  if (!props.processInfo.nodeId) {
    ElMessage.warning('节点信息异常')
    return
  }

  loading.value = true
  try {
    const res = await applyNodeApi({
      nodeId: props.processInfo.nodeId,
      processStatus: isAgree.value,
      description: form.value.comment,
      loginId: User.userInfo.userId,
    })

    if (res.status) {
      ElMessage.success('审批成功')
      form.value.comment = ''
      examine.value = false
      isAgree.value = undefined
      emit('applyNodeSuccess')
      emit('revoke')
    } else {
      // ElMessage.error(res.msg || '审批失败')
    }
  } catch (error) {
    // ElMessage.error('审批失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.project-h5 {
  .header-status {
    border: 1px solid var(--border-dark);

    .label {
      height: 40px;
      line-height: 40px;
      color: var(--text-regular);
      border-right: 1px solid var(--border-dark);
      border-bottom: 1px solid var(--border-dark);
    }

    .value {
      height: 40px;
      line-height: 40px;
      border-right: 1px solid var(--border-dark);
    }
  }

  :deep(.el-drawer__header) {
    padding: 20px !important;
    border-bottom: 1px solid var(--border-dark);

    .el-drawer__title {
      color: var(--text-primary);
    }
  }

  :deep(.el-overlay) {
    position: absolute !important;
    background: none !important;

    .el-drawer__header {
      margin-bottom: 0;
    }
  }

  .treat-info-container {
    border: 2px solid var(--el-color-primary);

    .form-item {
      border-bottom: 1px solid var(--el-color-primary);

      &:last-child {
        border-bottom: none;
      }
    }

    .form-label {
      font-size: var(--text-14);
      color: var(--el-color-primary);
      border-right: 1px solid var(--el-color-primary);
    }

    .info-title {
      position: relative;
      height: 48px;
      font-size: var(--text-16);
      line-height: 48px;
      color: var(--el-color-primary);
      border-bottom: 1px solid var(--el-color-primary);

      .info-title-icon {
        position: absolute;
        right: 8px;
        top: -2px;
      }
    }
  }

  .examine {
    z-index: 999999;
    padding: 10px 12px;
    background-color: var(--fill-dark);
  }
}
</style>
