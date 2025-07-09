const enum CertificateType {
  'SINGLE_CERTIFICATE' = '1', // 单身证明
  'BIRTH_PERMIT' = '2', // 准生证
  'BIRTH_CERTIFICATE' = '3', // 出生证
  'ONLY_CHILD_PARENTS_CERTIFICATE' = '4', // 独生子女父母光荣证
  'VACCINATION_CERTIFICATE' = '5', // 预防接种证
  'FAMILY_PLANNING_CERTIFICATE' = '6', // 节育证
  'CREMATION_AND_BURIAL_CERTIFICATE' = '7', // 火化证和安葬证
  'PENSION_INSURANCE_CERTIFICATE' = '8', // 养老保险证
  'GRADUATION_CERTIFICATE' = '9', // 毕业证
  'DEGREE_CERTIFICATE' = '10', // 学位证
  'RESIDENT_ID_CARD' = '11', // 居民身份证
  'RESIDENCE_PERMIT' = '12', // 居住证
  'VISA' = '13', // 签证
  'PASSPORT' = '14', // 护照
  'HOUSEHOLD_REGISTER' = '15', // 户口本
  'PARTY_MEMBER_CERTIFICATE' = '16', // 党员证
  'YOUTH_LEAGUE_MEMBER_CERTIFICATE' = '17', // 团员证
  'MILITARY_ID_CARD' = '18', // 军人证
  'HK_MACAU_PASS' = '19', // 港澳通行证
  'PROFESSIONAL_QUALIFICATION_CERTIFICATE' = '20', // 从业资格证
  'DRIVER_LICENSE' = '21', // 汽车驾驶证
  'STATE_OWNED_LAND_USE_CERTIFICATE' = '22', // 国有土地使用证
  'VEHICLE_REGISTRATION_CERTIFICATE' = '23', // 行驶证
  'ROAD_MAINTENANCE_FEE_CERTIFICATE' = '24', // 养路费证
  'OPERATING_LICENSE' = '25', // 营运证
  'BUSINESS_LICENSE' = '26', // 营业执照
  'OPERATING_PERMIT' = '27', // 经营许可证
  'TAX_REGISTRATION_CERTIFICATE' = '28', // 税务登记证
  'HEALTH_PERMIT' = '29', // 卫生许可证
  'FIRE_SAFETY_PERMIT' = '30', // 消防许可证
  'MARRIAGE_CERTIFICATE' = '31', // 结婚证
  'INTERNATIONAL_MARRIAGE_CERTIFICATE' = '32', // 涉外婚姻证明
  'DIVORCE_CERTIFICATE' = '33', // 离婚证
}
const CertificateTypeOptions = [
  { label: '单身证明', value: CertificateType.SINGLE_CERTIFICATE },
  { label: '准生证', value: CertificateType.BIRTH_PERMIT },
  { label: '出生证', value: CertificateType.BIRTH_CERTIFICATE },
  {
    label: '独生子女父母光荣证',
    value: CertificateType.ONLY_CHILD_PARENTS_CERTIFICATE,
  },
  { label: '预防接种证', value: CertificateType.VACCINATION_CERTIFICATE },
  { label: '节育证', value: CertificateType.FAMILY_PLANNING_CERTIFICATE },
  {
    label: '火化证和安葬证',
    value: CertificateType.CREMATION_AND_BURIAL_CERTIFICATE,
  },
  { label: '养老保险证', value: CertificateType.PENSION_INSURANCE_CERTIFICATE },
  { label: '毕业证', value: CertificateType.GRADUATION_CERTIFICATE },
  { label: '学位证', value: CertificateType.DEGREE_CERTIFICATE },
  { label: '居民身份证', value: CertificateType.RESIDENT_ID_CARD },
  { label: '居住证', value: CertificateType.RESIDENCE_PERMIT },
  { label: '签证', value: CertificateType.VISA },
  { label: '护照', value: CertificateType.PASSPORT },
  { label: '户口本', value: CertificateType.HOUSEHOLD_REGISTER },
  { label: '党员证', value: CertificateType.PARTY_MEMBER_CERTIFICATE },
  { label: '团员证', value: CertificateType.YOUTH_LEAGUE_MEMBER_CERTIFICATE },
  { label: '军人证', value: CertificateType.MILITARY_ID_CARD },
  { label: '港澳通行证', value: CertificateType.HK_MACAU_PASS },
  {
    label: '从业资格证',
    value: CertificateType.PROFESSIONAL_QUALIFICATION_CERTIFICATE,
  },
  { label: '汽车驾驶证', value: CertificateType.DRIVER_LICENSE },
  {
    label: '国有土地使用证',
    value: CertificateType.STATE_OWNED_LAND_USE_CERTIFICATE,
  },
  { label: '行驶证', value: CertificateType.VEHICLE_REGISTRATION_CERTIFICATE },
  {
    label: '养路费证',
    value: CertificateType.ROAD_MAINTENANCE_FEE_CERTIFICATE,
  },
  { label: '营运证', value: CertificateType.OPERATING_LICENSE },
  { label: '营业执照', value: CertificateType.BUSINESS_LICENSE },
  { label: '经营许可证', value: CertificateType.OPERATING_PERMIT },
  { label: '税务登记证', value: CertificateType.TAX_REGISTRATION_CERTIFICATE },
  { label: '卫生许可证', value: CertificateType.HEALTH_PERMIT },
  { label: '消防许可证', value: CertificateType.FIRE_SAFETY_PERMIT },
  { label: '结婚证', value: CertificateType.MARRIAGE_CERTIFICATE },
  {
    label: '涉外婚姻证明',
    value: CertificateType.INTERNATIONAL_MARRIAGE_CERTIFICATE,
  },
  { label: '离婚证', value: CertificateType.DIVORCE_CERTIFICATE },
]

export const CertificateTypeMap = CertificateTypeOptions.reduce(
  (acc: any, item: any) => {
    acc[item.value] = item.label
    return acc
  },
  {}
)

const enum ContractType {
  'CONTRACT_LABOR' = '1', // 劳动合同
  'CONTRACT_LABOR_SERVICE' = '2', // 劳动合同协议
  'CONTRACT_INTERNSHIP' = '3', // 实习合同
  'CONTRACT_OTHER' = '4', // 其他合同
}

const ContractTypeOptions = [
  { label: '劳动合同', value: ContractType.CONTRACT_LABOR },
  { label: '劳动合同协议', value: ContractType.CONTRACT_LABOR_SERVICE },
  { label: '实习合同', value: ContractType.CONTRACT_INTERNSHIP },
  { label: '其他合同', value: ContractType.CONTRACT_OTHER },
]

const enum EmployeeType {
  'FULL_TIME' = '1', // 全职
  'PART_TIME' = '2', // 兼职
  'INTERNSHIP' = '3', // 实习
  'OUTSOURCING' = '4', // 外包
  'TEMPORARY_WORKER' = '5', // 临时工
}

const EmployeeTypeOptions = [
  { label: '全职', value: EmployeeType.FULL_TIME },
  { label: '兼职', value: EmployeeType.PART_TIME },
  { label: '实习', value: EmployeeType.INTERNSHIP },
  { label: '外包', value: EmployeeType.OUTSOURCING },
  { label: '临时工', value: EmployeeType.TEMPORARY_WORKER },
]

export {
  CertificateType,
  CertificateTypeOptions,
  ContractType,
  ContractTypeOptions,
  EmployeeType,
  EmployeeTypeOptions,
}
