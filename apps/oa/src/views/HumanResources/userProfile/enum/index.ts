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
  { label: '劳务合同', value: ContractType.CONTRACT_LABOR },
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

export const genderOptions = [
  {
    label: '男',
    value: '0',
  },
  {
    label: '女',
    value: '1',
  },
]

// 五十六个民族
export const ethnicOptions = [
  { label: '汉族', value: '汉族' },
  { label: '蒙古族', value: '蒙古族' },
  { label: '回族', value: '回族' },
  { label: '藏族', value: '藏族' },
  { label: '维吾尔族', value: '维吾尔族' },
  { label: '苗族', value: '苗族' },
  { label: '彝族', value: '彝族' },
  { label: '壮族', value: '壮族' },
  { label: '布依族', value: '布依族' },
  { label: '朝鲜族', value: '朝鲜族' },
  { label: '满族', value: '满族' },
  { label: '侗族', value: '侗族' },
  { label: '瑶族', value: '瑶族' },
  { label: '白族', value: '白族' },
  { label: '土家族', value: '土家族' },
  { label: '哈尼族', value: '哈尼族' },
  { label: '哈萨克族', value: '哈萨克族' },
  { label: '傣族', value: '傣族' },
  { label: '黎族', value: '黎族' },
  { label: '傈僳族', value: '傈僳族' },
  { label: '佤族', value: '佤族' },
  { label: '畲族', value: '畲族' },
  { label: '高山族', value: '高山族' },
  { label: '拉祜族', value: '拉祜族' },
  { label: '水族', value: '水族' },
  { label: '东乡族', value: '东乡族' },
  { label: '纳西族', value: '纳西族' },
  { label: '景颇族', value: '景颇族' },
  { label: '柯尔克孜族', value: '柯尔克孜族' },
  { label: '土族', value: '土族' },
  { label: '达斡尔族', value: '达斡尔族' },
  { label: '仫佬族', value: '仫佬族' },
  { label: '羌族', value: '羌族' },
  { label: '布朗族', value: '布朗族' },
  { label: '撒拉族', value: '撒拉族' },
  { label: '毛南族', value: '毛南族' },
  { label: '仡佬族', value: '仡佬族' },
  { label: '锡伯族', value: '锡伯族' },
  { label: '阿昌族', value: '阿昌族' },
  { label: '普米族', value: '普米族' },
  { label: '塔吉克族', value: '塔吉克族' },
  { label: '怒族', value: '怒族' },
  { label: '乌孜别克族', value: '乌孜别克族' },
  { label: '俄罗斯族', value: '俄罗斯族' },
  { label: '鄂温克族', value: '鄂温克族' },
  { label: '德昂族', value: '德昂族' },
  { label: '保安族', value: '保安族' },
  { label: '裕固族', value: '裕固族' },
  { label: '京族', value: '京族' },
  { label: '塔塔尔族', value: '塔塔尔族' },
  { label: '独龙族', value: '独龙族' },
  { label: '鄂伦春族', value: '鄂伦春族' },
  { label: '赫哲族', value: '赫哲族' },
  { label: '门巴族', value: '门巴族' },
  { label: '珞巴族', value: '珞巴族' },
  { label: '基诺族', value: '基诺族' },
]

// 婚否
export const maritalStatusOptions = [
  { label: '未婚', value: '未婚' },
  { label: '已婚', value: '已婚' },
  { label: '离异', value: '离异' },
  { label: '丧偶', value: '丧偶' },
]

// 政治面貌
export const politicalStatusOptions = [
  { label: '共青团员', value: '共青团员' },
  { label: '民建党', value: '民建党' },
  { label: '群众', value: '群众' },
  { label: '团员', value: '团员' },
  { label: '中共党员', value: '中共党员' },
  { label: '其他', value: '其他' },
]

// 学位
export const degreeOptions = [
  { label: '无', value: '无' },
  { label: '学士', value: '学士' },
  { label: '硕士', value: '硕士' },
  { label: '博士', value: '博士' },
]

// 学历
export const educationOptions = [
  { label: '高中', value: '高中' },
  { label: '中专', value: '中专' },
  { label: '大专', value: '大专' },
  { label: '本科', value: '本科' },
  { label: '硕士', value: '硕士' },
  { label: '硕研', value: '硕研' },
  { label: '博研', value: '博研' },
]
export const educationValue = [
  '高中',
  '中专',
  '大专',
  '本科',
  '硕士',
  '硕研',
  '博研',
]

// 职称
export const professionalTitleOptions = [
  { label: '无', value: '无' },
  { label: '初级工', value: '初级工' },
  { label: '中级工', value: '中级工' },
  { label: '高级工', value: '高级工' },
  { label: '技师', value: '技师' },
  { label: '助理工程师', value: '助理工程师' },
  { label: '工程师', value: '工程师' },
  { label: '高级工程师', value: '高级工程师' },
  { label: '会计师', value: '会计师' },
  { label: '政工师', value: '政工师' },
  { label: '高级政工师', value: '高级政工师' },
  { label: '研究员', value: '研究员' },
]

// 职称类别
export const titleCategoryOptions = [
  { label: '无', value: '无' },
  { label: '初级', value: '初级' },
  { label: '初级工', value: '初级工' },
  { label: '中级', value: '中级' },
  { label: '中级工', value: '中级工' },
  { label: '副高', value: '副高' },
  { label: '高级工', value: '高级工' },
  { label: '正高', value: '正高' },
]

// 职称系列
export const titleSeriesOptions = [
  { label: '工程', value: '工程' },
  { label: '会计', value: '会计' },
  { label: '政工', value: '政工' },
  { label: '其他', value: '其他' },
]

// 人员类别1
export const personnelCategory1Options = [
  { label: '管理人员', value: '管理人员' },
  { label: '技能人员', value: '技能人员' },
  { label: '科技人员', value: '科技人员' },
]

// 人员类别2
export const personnelCategory2Options = [
  { label: '测试（含试验）人员', value: '测试（含试验）人员' },
  { label: '产品设计人员', value: '产品设计人员' },
  { label: '初级工', value: '初级工' },
  { label: '单位领导班子人员', value: '单位领导班子人员' },
  { label: '党群政工管理人员', value: '党群政工管理人员' },
  { label: '工艺人员', value: '工艺人员' },
  { label: '技术基础及保障人员', value: '技术基础及保障人员' },
  { label: '经营管理人员', value: '经营管理人员' },
  { label: '科研生产管理人员', value: '科研生产管理人员' },
  { label: '其他技能人员', value: '其他技能人员' },
  { label: '其他科技人员', value: '其他科技人员' },
  { label: '形号（产品）管理人员', value: '形号（产品）管理人员' },
  { label: '形号（产品）设计人员', value: '形号（产品）设计人员' },
  { label: '形号设计人员', value: '形号设计人员' },
  { label: '中级工', value: '中级工' },
  { label: '综合保障管理人员', value: '综合保障管理人员' },
]

// 人员类别3
export const personnelCategory3Options = [
  { label: '工人', value: '工人' },
  { label: '专业技术人员', value: '专业技术人员' },
]

// 特殊项标识
export const specialIdentifierOptions = [
  { label: '无', value: '无' },
  { label: '财金审计管理人员', value: '财金审计管理人员' },
  { label: '测试（含试验）人员', value: '测试（含试验）人员' },
  { label: '测试副主任师', value: '测试副主任师' },
  { label: '测试技术员', value: '测试技术员' },
  { label: '测试管理员', value: '测试管理员' },
  { label: '测试主任师', value: '测试主任师' },
  { label: '产品副主任设计师', value: '产品副主任设计师' },
  { label: '产品设计师', value: '产品设计师' },
  { label: '产品主管设计师', value: '产品主管设计师' },
  { label: '初级工', value: '初级工' },
  { label: '党政工团管理员', value: '党政工团管理员' },
  { label: '调度/指挥', value: '调度/指挥' },
  { label: '副主任工程师', value: '副主任工程师' },
  { label: '工艺师', value: '工艺师' },
  { label: '后勤保障管理员', value: '后勤保障管理员' },
  { label: '机要档案管理员', value: '机要档案管理员' },
  { label: '技术基础及保障人员', value: '技术基础及保障人员' },
  { label: '领导人员', value: '领导人员' },
  { label: '其他技能人员', value: '其他技能人员' },
  { label: '其他科技人员', value: '其他科技人员' },
  { label: '人力资源管理员', value: '人力资源管理员' },
  { label: '物资管理员', value: '物资管理员' },
]

// 分类标签
export const classificationTagOptions = [
  { label: '海外', value: '海外' },
  { label: '型号两总副职', value: '型号两总副职' },
  { label: '型号两总副职-海外', value: '型号两总副职-海外' },
  { label: '型号正副主任', value: '型号正副主任' },
]

// 技术级别
export const technicalLevelOptions = [
  { label: '其他', value: '其他' },
  { label: '技术员', value: '技术员' },
  { label: '设计师', value: '设计师' },
  { label: '主管设计师', value: '主管设计师' },
  { label: '主管师', value: '主管师' },
  { label: '主任师', value: '主任师' },
  { label: '副主任师', value: '副主任师' },
  { label: '其他各类副主任师', value: '其他各类副主任师' },
  { label: '工艺师', value: '工艺师' },
  { label: '调度/指挥', value: '调度/指挥' },
  { label: '总设计师', value: '总设计师' },
  { label: '副总设计师', value: '副总设计师' },
  { label: '副总指挥', value: '副总指挥' },
]
