import { cloneDeep } from 'lodash-es'

/**
 * 对象和Json工具函数都放在此工具类
 */
export default {
  /**
   * 对象判空
   * @param obj 对象
   */
  isNull(obj: any) {
    return obj === null || obj === undefined
  },
  /**
   * 对象判非空
   * @param obj 对象
   */
  isNotNull(obj: any) {
    return !this.isNull(obj)
  },
  /**
   * 对象深拷贝
   */
  deepClone(obj: any) {
    return cloneDeep(obj)
  },
  /**
   * 清空对象数据
   */
  emptyObj(obj: { [key: string]: any }) {
    for (const key in obj) {
      const value = obj[key]
      if (value instanceof Array) {
        obj[key] = []
      } else if (typeof value === 'string') {
        obj[key] = ''
      } else {
        obj[key] = null
      }
    }
  },
  /**
   * 转换Json为jsObj
   */
  parseJsonToObj(val: any) {
    return typeof val === 'string' ? JSON.parse(val) : val
  },
  /**
   * 判断字符串是否为JsonString,如果是直接返回对象，如果不是则返回false
   */
  isJsonString(str: string) {
    try {
      const obj = JSON.parse(str)
      if (typeof obj === 'object') {
        return obj
      }
    } catch (e) {
      console.log(e)
    }
    return false
  },
  /**
   * 计算对象的Hash值
   */
  getHashCode(e: any) {
    if (e instanceof Object) {
      e = JSON.stringify(e)
    }
    let hash = 0
    if (e.length === 0) {
      return hash
    }

    let chr
    for (let i = 0, len = e.length; i < len; i++) {
      chr = e.charCodeAt(i)
      hash = (hash << 5) - hash + chr
      /* 转为4字节整型 */
      hash |= 0
    }
    return hash
  },
}
