import { ref } from 'vue'

export const useUserListSignIn = () => {
  const userListSignInDialogVisible = ref(false)

  const userListSignInDialogType = ref<'参与' | '抄送'>('参与')
  const showUserListSignInDialog = (type: '参与' | '抄送') => {
    userListSignInDialogVisible.value = true
    userListSignInDialogType.value = type
  }

  return {
    userListSignInDialogVisible,
    userListSignInDialogType,
    showUserListSignInDialog,
  }
}
