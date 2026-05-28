import type {
  AiParseResult,
  ReportPlanRow,
  ReportResultParam,
  ReportResultSummary,
} from './types'

// mock shared 字段暂用名字，实际 API 返回后应改为用户ID
export const MOCK_REPORT_PLAN_DATA: ReportPlanRow[] = [
  {
    id: 'TASK-20260520-001',
    reportName: '阿曼01 健康判读报表',
    satelliteId: 'WX-A01',
    creator: 'Anna',
    createTime: '2026-05-20 09:12:30',
    status: 'running',
    progress: 68,
    shared: [],
    updateTime: '2026-05-20 10:08:16',
  },
  {
    id: 'TASK-20260520-002',
    reportName: '星上电源健康判读',
    satelliteId: 'WX-A02',
    creator: 'Anna',
    createTime: '2026-05-20 09:36:18',
    status: 'pending',
    progress: 12,
    shared: [],
    updateTime: '2026-05-20 09:38:04',
  },
  {
    id: 'TASK-20260519-007',
    reportName: '载荷温度健康判读',
    satelliteId: 'WX-A03',
    creator: '王敏',
    createTime: '2026-05-19 21:12:22',
    status: 'completed',
    progress: 100,
    shared: [],
    updateTime: '2026-05-19 21:18:40',
  },
  {
    id: 'TASK-20260519-008',
    reportName: '姿控参数健康判读',
    satelliteId: 'WX-A04',
    creator: '赵雷',
    createTime: '2026-05-19 21:34:55',
    status: 'failed',
    progress: 100,
    shared: [],
    updateTime: '2026-05-19 21:41:01',
  },
  {
    id: 'TASK-20260518-003',
    reportName: '整星温控健康报表',
    satelliteId: 'WX-B01',
    creator: '刘洋',
    createTime: '2026-05-18 14:22:09',
    status: 'completed',
    progress: 100,
    shared: [],
    updateTime: '2026-05-18 14:29:11',
  },
  {
    id: 'TASK-20260518-004',
    reportName: '遥测异常趋势分析报表',
    satelliteId: 'WX-B02',
    creator: '周工',
    createTime: '2026-05-18 15:10:21',
    status: 'running',
    progress: 43,
    shared: [],
    updateTime: '2026-05-20 10:09:22',
  },
  {
    id: 'TASK-20260517-011',
    reportName: '热控参数月度健康判读',
    satelliteId: 'WX-C01',
    creator: 'Anna',
    createTime: '2026-05-17 11:04:05',
    status: 'cancelled',
    progress: 0,
    shared: [],
    updateTime: '2026-05-17 11:20:00',
  },
]

export const MOCK_REPORT_MONTHS = [
  '2026-01',
  '2026-02',
  '2026-03',
  '2026-04',
  '2026-05',
]

export const MOCK_REPORT_RESULT_PARAMS: ReportResultParam[] = [
  {
    name: 'A01_FJ0037_高分相机FPGA温度',
    curveData: [3.7192, 2.1153, 3.328, 4.0121, 4.3001],
    curveColor: '#67c23a',
    avg: ['3.7192', '2.1153', '3.3280', '4.0121', '4.3001'],
    max: ['43.0000', '28.0000', '31.2000', '35.4000', '37.0000'],
    min: ['0.0000', '0.0000', '0.2000', '0.1000', '0.0000'],
  },
  {
    name: 'A01_FJ0038_高分相机CMOS温度',
    curveData: [4.7115, 2.7059, 4.201, 5.1042, 5.2904],
    curveColor: '#409eff',
    avg: ['4.7115', '2.7059', '4.2010', '5.1042', '5.2904'],
    max: ['21.1500', '21.6000', '23.0000', '22.5000', '24.2000'],
    min: ['16.6000', '18.5000', '17.8000', '18.1000', '18.9000'],
  },
  {
    name: 'A01_FF0002_高分相机一次镜框架主温度采样值_通道1',
    curveData: [19.6475, 19.4844, 20.0331, 20.4012, 20.801],
    curveColor: '#409eff',
    avg: ['19.6475', '19.4844', '20.0331', '20.4012', '20.8010'],
    max: ['21.0500', '21.6000', '21.8000', '22.0000', '22.3000'],
    min: ['12.5000', '19.2500', '19.1000', '19.6000', '19.9000'],
  },
]

export const MOCK_REPORT_RESULT_SUMMARY: ReportResultSummary = {
  abnormalParams: [0, 0, 0, 0, 0],
  conclusions: ['正常', '正常', '正常', '正常', '正常'],
  abnormalAnalysis:
    '暂无异常；若当前周期仍在生成，结果列保持锁定或展示"生成中"。',
}

/** AI 智能录入解析结果 mock 数据 */
export const MOCK_AI_PARSE_RESULT: AiParseResult = {
  title: 'GNSS模块健康评估',
  contentSummary:
    'GNSS模块加电后接收GNSS导航信号，为卫星平台提供PVT数据。2023年11月1日~2024年5月15日周期内，GNSS模块各遥测参数均在正常范围内。',
  codeList: [
    {
      code: 'XH030',
      type: 2,
      keys: ['1749682811524087882', '1750408174536290343'],
    },
    {
      code: 'XH031',
      type: 2,
      keys: ['1749682811524087882', '1750408174536290344'],
    },
  ],
}

export const MOCK_SATELLITE_OPTIONS = {
  status: true,
  code: '200',
  msg: 'string',
  info: {
    condition: {
      satelliteId: 0,
      paramReportDtls: [
        {
          type: '1',
          paramId: 0,
          rang: 'string',
          paraCode: 'string',
          paraName: 'string',
          pkgId: 0,
          joinParamList: ['string'],
        },
      ],
      timeRanges: [
        {
          startTime: '2026-05-26',
          endTime: '2026-05-26',
        },
      ],
      timeRange: {
        startTime: '2026-05-26',
        endTime: '2026-05-26',
      },
      reportType: 0,
      reportName: 'string',
      reportDesc: 'string',
      batchSatelliteIds: [0],
    },
    dataMap: {
      additionalProp1: 'string',
      additionalProp2: 'string',
      additionalProp3: 'string',
    },
  },
}
