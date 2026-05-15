import {
  ViewTypeEnum,
  deleteMeetingUserGroupApi,
  editMeetingUserGroupApi,
  listPageMeetingUserGroupApi,
  ListPageMeetingUserGroupType,
  saveMeetingUserGroupApi,
} from '@oa/api/space-cloud-office-platform/meetingRoom'
import { useMeetingSystemStore } from '@oa/store'

import { onMounted, ref, watch } from 'vue'

import type { FormInstance } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'

const useMyGroup = () => {
  const meetingSystemStore = useMeetingSystemStore()
  const myGroupList = ref<ListPageMeetingUserGroupType[]>([])

  const getMyGroupList = async () => {
    const res = await listPageMeetingUserGroupApi({
      current: 1,
      size: 100000,
    })
    if (res.status) {
      myGroupList.value = res.info.records
    }
  }

  const addVisible = ref(false)
  const addGroupFormRef = ref<FormInstance>()

  watch(
    () => addVisible.value,
    (newVal) => {
      if (!newVal) {
        addGroupFormRef.value?.resetFields()
        addGroupForm.value.id = ''
        addGroupForm.value.groupName = ''
        addGroupForm.value.viewType = ViewTypeEnum.PRIVATE
        addGroupForm.value.groupUserIdList = []
      }
    }
  )

  const addGroupForm = ref<{
    id: string
    groupName: string
    viewType: ViewTypeEnum
    groupUserIdList: string[]
  }>({
    id: '',
    groupName: '',
    viewType: ViewTypeEnum.PRIVATE,
    groupUserIdList: [],
  })

  const viewTypeOptions = [
    { label: '个人', value: ViewTypeEnum.PRIVATE },
    { label: '所有人', value: ViewTypeEnum.PUBLIC },
  ]

  const addGroupRules = ref({
    groupName: [
      {
        required: true,
        message: '请输入群组名称',
        trigger: ['blur', 'change'],
      },
    ],
    viewType: [
      {
        required: true,
        message: '请选择查看类型',
        trigger: ['blur', 'change'],
      },
    ],
    groupUserIdList: [
      {
        required: true,
        message: '请选择群组成员',
        trigger: ['blur', 'change'],
      },
    ],
  })

  const submit = async () => {
    await addGroupFormRef.value?.validate()
    const isEdit = !!addGroupForm.value.id
    const res = await (isEdit
      ? editMeetingUserGroupApi({
          id: addGroupForm.value.id,
          groupName: addGroupForm.value.groupName,
          viewType: addGroupForm.value.viewType,
          groupUserIdList: addGroupForm.value.groupUserIdList,
        })
      : saveMeetingUserGroupApi({
          id: addGroupForm.value.id,
          groupName: addGroupForm.value.groupName,
          viewType: addGroupForm.value.viewType,
          groupUserIdList: addGroupForm.value.groupUserIdList.map((item) =>
            String(item)
          ),
        }))
    if (res.status) {
      ElMessage.success(isEdit ? '编辑群组成功' : '添加群组成功')
      addVisible.value = false
      getMyGroupList()
    }
  }

  const handleEdit = (row: ListPageMeetingUserGroupType) => {
    addGroupForm.value = {
      id: row.id,
      groupName: row.groupName,
      viewType: row.viewType,
      groupUserIdList: row.groupUserIdList,
    }
    addVisible.value = true
  }

  const handleDelete = async (row: ListPageMeetingUserGroupType) => {
    try {
      await ElMessageBox.confirm('确定要删除该群组吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
      const res = await deleteMeetingUserGroupApi([row.id])
      if (res.status) {
        ElMessage.success('删除成功')
        getMyGroupList()
      }
    } catch (error) {
      // 用户取消删除
    }
  }

  const openAddGroup = () => {
    addGroupForm.value = {
      id: '',
      groupName: '',
      viewType: ViewTypeEnum.PRIVATE,
      groupUserIdList: [],
    }
    addVisible.value = true
  }

  onMounted(() => {
    getMyGroupList()
  })

  return {
    myGroupList,
    getMyGroupList,
    addVisible,
    addGroupForm,
    addGroupRules,
    addGroupFormRef,
    viewTypeOptions,
    submit,
    handleEdit,
    handleDelete,
    openAddGroup,
    meetingSystemStore,
  }
}

export default useMyGroup