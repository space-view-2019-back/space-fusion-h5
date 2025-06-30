export interface KPI_SAVE {
  id: number | null | undefined | string
  name: string
  code: string
  categoryId: number
  type: number
  scoreMin: number
  scoreMax: number
  deptIdList: string
  description: string
}

export interface WeightList {
  id?: number
  weight: number
  refId: number
  delFlag: string
  detailList: any[]
}

export interface SaveTemplate {
  id?: number | string
  name: string
  scoringMethod: string | number
  indicatorWeight: boolean
  categoryWeight: boolean
  indicatorWeightMustBe100: boolean
  categoryWeightMustBe100: boolean
  perCategoryWeightMustBe100: boolean
  conversionFactor: number | string
  weightList: WeightList[]
  userId?: number | string
}
