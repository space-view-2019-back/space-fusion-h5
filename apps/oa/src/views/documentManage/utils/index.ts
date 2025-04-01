import { ProcessStatus, ProcessStatusMap } from '../enum'

export const getStatusType = (status: number) => {
  switch (status) {
    case ProcessStatus.COMPLETED:
      return 'success'
    case ProcessStatus.REJECTED:
      return 'danger'
    case ProcessStatus.IN_PROGRESS:
      return 'primary'
    case ProcessStatus.UN_START:
      return 'info'
    case ProcessStatus.REVOKED:
      return 'warning'
    default:
      return 'warning'
  }
}

export const getStatus = (status: number) => {
  // @ts-ignore
  return ProcessStatusMap[status] || status
}

export const getFileName = (file: string) => {
  return file.split('/').pop()
}

export const getIcon = (file: string) => {
  if (file.includes('.pdf')) {
    return 'pdf'
  }

  if (file.includes('.docx') || file.includes('.doc')) {
    return 'docx'
  }

  if (file.includes('.xlsx') || file.includes('.xls')) {
    return 'excel'
  }
}
