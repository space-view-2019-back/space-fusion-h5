import axios from '../../utils/request'
import {
  ApiListItem,
  ChangeSort,
  DirItem,
  ManageDir,
  ManageResource,
  MenuItem,
  ResourceItem,
} from './types/ResourceTypes'

export default class ResourceAPI {
  /**
   * 获取目录列表
   */
  static getDirList(systemId: string) {
    return axios.postJson<DirItem[]>(
      `/space-fusion-basic/resource/getDirList`,
      {
        systemId,
      }
    )
  }
  /**
   * 新增或更新目录
   */
  static manageDir(query: ManageDir) {
    return axios.postJson<string>(
      `/space-fusion-basic/resource/manageDir`,
      query
    )
  }
  /**
   * 获取菜单列表
   */
  static getMenuList(dirId: string) {
    return axios.get<MenuItem[]>(`/space-fusion-basic/resource/getMenuList`, {
      dirId,
    })
  }
  /**
   * 新增或更新菜单
   */
  static manageMenu(query: MenuItem) {
    return axios.postJson<string>(
      `/space-fusion-basic/resource/manageMenu`,
      query
    )
  }
  /**
   * 获取资源列表
   */
  static getResList(menuId: string) {
    return axios.get<ResourceItem[]>(
      `/space-fusion-basic/resource/getResList`,
      {
        menuId,
      }
    )
  }
  /**
   * 新增或更新资源
   */
  static manageResource(query: ManageResource) {
    return axios.postJson(`/space-fusion-basic/resource/manageResource`, query)
  }
  /**
   * 删除模块、菜单或资源
   */
  static removeResource(dataId: string) {
    return axios.post(`/space-fusion-basic/resource/removeResource`, { dataId })
  }
  /**
   * 获取API列表
   */
  static getApiList(systemId: string) {
    return axios.get<ApiListItem[]>(`/space-fusion-basic/resource/getApiList`, {
      systemId,
    })
  }
  /**
   * 调整顺序
   */
  static changeSort(query: ChangeSort) {
    return axios.postJson<ApiListItem[]>(
      `/space-fusion-basic/resource/changeSort`,
      query
    )
  }
}
