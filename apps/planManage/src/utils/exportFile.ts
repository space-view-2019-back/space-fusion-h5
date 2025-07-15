// 引入file插件
// 引入xlsx插件
import * as FileSaver from 'file-saver'
import * as XLSX from 'xlsx'

/**
 * 前端导出excel
 */
export const exportExcelFront = (
  tableClassName: string,
  fileName: string,
  fun?: Function
) => {
  const tableElement = document.querySelector(`.${tableClassName}`)

  if (!tableElement) {
    return
  }

  //导出当前表格
  const wb = XLSX.utils.table_to_book(tableElement, { raw: true })
  const wbout = XLSX.write(wb, {
    bookType: 'xlsx',
    bookSST: true,
    type: 'array',
  })
  try {
    FileSaver.saveAs(
      new Blob([wbout], { type: 'application/octet-stream' }),
      `${fileName}.xlsx`
    ) //文件名
  } catch (e) {
    if (typeof console !== 'undefined') console.log(e, wbout)
  } finally {
    if (fun) {
      setTimeout(() => {
        fun()
      }, 500)
    }
  }
  return wbout
}
