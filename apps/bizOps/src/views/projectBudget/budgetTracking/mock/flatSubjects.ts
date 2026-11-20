import type { FlatSubject } from '../types'

/** 预算科目扁平 mock（金额单位：元） */
export const flatSubjects: FlatSubject[] = [
  {
    "code": "YS01",
    "name": "企业预算（商密网单位专用）",
    "parentCode": null,
    "budget": 184058364.03,
    "executed": 14892548.23
  },
  {
    "code": "YS0100010001",
    "name": "部门费",
    "parentCode": "YS01",
    "budget": 312700,
    "executed": 256771.81
  },
  {
    "code": "YS0100010001005",
    "name": "2026年部门费用",
    "parentCode": "YS0100010001",
    "budget": 312700,
    "executed": 256771.81
  },
  {
    "code": "YS0100010001005005",
    "name": "市场部部门费用",
    "parentCode": "YS0100010001005",
    "budget": 312700,
    "executed": 256771.81
  },
  {
    "code": "YS0100010001005005001",
    "name": "市场部部门费用-差旅费（国内业务）",
    "parentCode": "YS0100010001005005",
    "budget": 279800,
    "executed": 246441.5
  },
  {
    "code": "YS0100010001005005002",
    "name": "市场部部门费用-差旅费（国际业务）",
    "parentCode": "YS0100010001005005",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010001005005003",
    "name": "市场部部门费用-评审费（国内业务）",
    "parentCode": "YS0100010001005005",
    "budget": 3500,
    "executed": null
  },
  {
    "code": "YS0100010001005005004",
    "name": "市场部部门费用-评审费（国际业务）",
    "parentCode": "YS0100010001005005",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010001005005005",
    "name": "市场部部门费用-会议费（国内业务）",
    "parentCode": "YS0100010001005005",
    "budget": 3200,
    "executed": null
  },
  {
    "code": "YS0100010001005005006",
    "name": "市场部部门费用-会议费（国际业务）",
    "parentCode": "YS0100010001005005",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010001005005007",
    "name": "市场部部门费用-专家咨询费",
    "parentCode": "YS0100010001005005",
    "budget": 1700,
    "executed": null
  },
  {
    "code": "YS0100010001005005008",
    "name": "市场部部门费用-交通费",
    "parentCode": "YS0100010001005005",
    "budget": 2700,
    "executed": 767.04
  },
  {
    "code": "YS0100010001005005009",
    "name": "市场部部门费用-业务费",
    "parentCode": "YS0100010001005005",
    "budget": 21800,
    "executed": 9563.27
  },
  {
    "code": "YS0100010002",
    "name": "归口费用",
    "parentCode": "YS01",
    "budget": 99644500,
    "executed": 3185563.45
  },
  {
    "code": "YS0100010002005",
    "name": "2026年归口费用",
    "parentCode": "YS0100010002",
    "budget": 99644500,
    "executed": 3185563.45
  },
  {
    "code": "YS0100010002005005",
    "name": "市场部归口费用",
    "parentCode": "YS0100010002005",
    "budget": 97453900,
    "executed": 1848058.37
  },
  {
    "code": "YS0100010002005005001",
    "name": "市场经营部归口费用-知识产权",
    "parentCode": "YS0100010002005005",
    "budget": 325000.0,
    "executed": 189726
  },
  {
    "code": "YS0100010002005005001001",
    "name": "市场经营部归口费用-知识产权-知识产权申请与维护",
    "parentCode": "YS0100010002005005001",
    "budget": 215000.0,
    "executed": 186826
  },
  {
    "code": "YS0100010002005005001002",
    "name": "市场经营部归口费用-知识产权-论文版面费",
    "parentCode": "YS0100010002005005001",
    "budget": 10000.0,
    "executed": 2900
  },
  {
    "code": "YS0100010002005005001003",
    "name": "市场经营部归口费用-知识产权-科技奖励申请费用",
    "parentCode": "YS0100010002005005001",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010002005005001004",
    "name": "市场经营部归口费用-知识产权-专利分析布局",
    "parentCode": "YS0100010002005005001",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010002005005001005",
    "name": "市场经营部归口费用-知识产权-知识产权体系贯标",
    "parentCode": "YS0100010002005005001",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010002005005001006",
    "name": "市场经营部归口费用-知识产权-团体标准",
    "parentCode": "YS0100010002005005001",
    "budget": 100000.0,
    "executed": null
  },
  {
    "code": "YS0100010002005005002",
    "name": "市场经营部归口费用-理事会会费、年费",
    "parentCode": "YS0100010002005005",
    "budget": 240000.0,
    "executed": null
  },
  {
    "code": "YS0100010002005005003",
    "name": "市场经营部归口费用-材料制作费",
    "parentCode": "YS0100010002005005",
    "budget": 50000.0,
    "executed": null
  },
  {
    "code": "YS0100010002005005004",
    "name": "市场经营部归口费用-市场费",
    "parentCode": "YS0100010002005005",
    "budget": 180000.0,
    "executed": 15832.37
  },
  {
    "code": "YS0100010002005005005",
    "name": "市场经营部归口费用-国内展览展会",
    "parentCode": "YS0100010002005005",
    "budget": 60000.0,
    "executed": null
  },
  {
    "code": "YS0100010002005005006",
    "name": "市场经营部归口费用-国际展览展会",
    "parentCode": "YS0100010002005005",
    "budget": 150000.0,
    "executed": null
  },
  {
    "code": "YS0100010002005005007",
    "name": "市场经营部归口费用-卫星运管费",
    "parentCode": "YS0100010002005005",
    "budget": 282500,
    "executed": 52500
  },
  {
    "code": "YS0100010002005005008",
    "name": "市场经营部归口费用-频率协调费",
    "parentCode": "YS0100010002005005",
    "budget": 80000.0,
    "executed": null
  },
  {
    "code": "YS0100010002005005009",
    "name": "市场经营部归口费用-频率占用费",
    "parentCode": "YS0100010002005005",
    "budget": 1347600,
    "executed": 720600
  },
  {
    "code": "YS0100010002005005010",
    "name": "市场经营部归口费用-高分专线",
    "parentCode": "YS0100010002005005",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010002005005011",
    "name": "市场经营部归口费用-中标服务费",
    "parentCode": "YS0100010002005005",
    "budget": 100000.0,
    "executed": null
  },
  {
    "code": "YS0100010002005005012",
    "name": "市场经营部归口费用-标准发布费用",
    "parentCode": "YS0100010002005005",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010002005005013",
    "name": "型号外协",
    "parentCode": "YS0100010002005005",
    "budget": 94638800,
    "executed": 869400
  },
  {
    "code": "YS0100010002005005013001",
    "name": "型号外协-太敏",
    "parentCode": "YS0100010002005005013",
    "budget": 292600,
    "executed": null
  },
  {
    "code": "YS0100010002005005013002",
    "name": "型号外协-磁强计",
    "parentCode": "YS0100010002005005013",
    "budget": 354000.0,
    "executed": null
  },
  {
    "code": "YS0100010002005005013003",
    "name": "型号外协-整星采购",
    "parentCode": "YS0100010002005005013",
    "budget": 87557800,
    "executed": null
  },
  {
    "code": "YS0100010002005005013004",
    "name": "型号外协-星敏感器",
    "parentCode": "YS0100010002005005013",
    "budget": 2880000.0,
    "executed": null
  },
  {
    "code": "YS0100010002005005013005",
    "name": "型号外协-MEMS陀螺",
    "parentCode": "YS0100010002005005013",
    "budget": 560200,
    "executed": null
  },
  {
    "code": "YS0100010002005005013006",
    "name": "型号外协-动量轮",
    "parentCode": "YS0100010002005005013",
    "budget": 1495800,
    "executed": 613800
  },
  {
    "code": "YS0100010002005005013007",
    "name": "型号外协-磁力矩器",
    "parentCode": "YS0100010002005005013",
    "budget": 20000.0,
    "executed": 20000.0
  },
  {
    "code": "YS0100010002005005013008",
    "name": "型号外协-压紧释放机构",
    "parentCode": "YS0100010002005005013",
    "budget": 288000.0,
    "executed": null
  },
  {
    "code": "YS0100010002005005013009",
    "name": "型号外协-天线",
    "parentCode": "YS0100010002005005013",
    "budget": 75600,
    "executed": 55600
  },
  {
    "code": "YS0100010002005005013010",
    "name": "型号外协-推进模块",
    "parentCode": "YS0100010002005005013",
    "budget": 574800,
    "executed": null
  },
  {
    "code": "YS0100010002005005013011",
    "name": "型号外协-蓄电池组",
    "parentCode": "YS0100010002005005013",
    "budget": 540000.0,
    "executed": 180000.0
  },
  {
    "code": "YS0100010002005007",
    "name": "往来款",
    "parentCode": "YS0100010002005",
    "budget": 2190600,
    "executed": 1337505.08
  },
  {
    "code": "YS0100010003",
    "name": "预研项目",
    "parentCode": "YS01",
    "budget": 5274980,
    "executed": 73564.23
  },
  {
    "code": "YS0100010003005",
    "name": "2026年预研项目",
    "parentCode": "YS0100010003",
    "budget": 5274980,
    "executed": 73564.23
  },
  {
    "code": "YS0100010003005001",
    "name": "2026年 miniSAR",
    "parentCode": "YS0100010003005",
    "budget": 2760000.0,
    "executed": 60000.0
  },
  {
    "code": "YS0100010003005001002",
    "name": "2026年 miniSAR 外协费",
    "parentCode": "YS0100010003005001",
    "budget": 2760000.0,
    "executed": 60000.0
  },
  {
    "code": "YS0100010003005002",
    "name": "2026年 YY21002-DZJG",
    "parentCode": "YS0100010003005",
    "budget": 27700,
    "executed": null
  },
  {
    "code": "YS0100010003005002002",
    "name": "2026年 YY21002-DZJG 外协费",
    "parentCode": "YS0100010003005002",
    "budget": 27700,
    "executed": null
  },
  {
    "code": "YS0100010003005004",
    "name": "2026年 YY23001-SysML",
    "parentCode": "YS0100010003005",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010003005004002",
    "name": "2026年 YY23001-SysML 外协费",
    "parentCode": "YS0100010003005004",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010003005007",
    "name": "2026年 AIT-DW",
    "parentCode": "YS0100010003005",
    "budget": 249000.0,
    "executed": 5375.83
  },
  {
    "code": "YS0100010003005007001",
    "name": "2026年 AIT-DW 材料费",
    "parentCode": "YS0100010003005007",
    "budget": 140000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005007002",
    "name": "2026年 AIT-DW 外协费",
    "parentCode": "YS0100010003005007",
    "budget": 80000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005007003",
    "name": "2026年 AIT-DW 差旅费",
    "parentCode": "YS0100010003005007",
    "budget": 20000.0,
    "executed": 4320
  },
  {
    "code": "YS0100010003005007004",
    "name": "2026年 AIT-DW 专家咨询费",
    "parentCode": "YS0100010003005007",
    "budget": 6000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005007005",
    "name": "2026年 AIT-DW 发运运杂",
    "parentCode": "YS0100010003005007",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010003005007006",
    "name": "2026年 AIT-DW 试验费",
    "parentCode": "YS0100010003005007",
    "budget": 3000.0,
    "executed": 1055.83
  },
  {
    "code": "YS0100010003005007007",
    "name": "2026年 AIT-DW 组织协调费",
    "parentCode": "YS0100010003005007",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010003005012",
    "name": "2026年 XW22001-QinghuaKJJXB",
    "parentCode": "YS0100010003005",
    "budget": 270000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005012001",
    "name": "2026年 XW22001-QinghuaKJJXB 材料费",
    "parentCode": "YS0100010003005012",
    "budget": 270000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005012002",
    "name": "2026年 XW22001-QinghuaKJJXB 外协费",
    "parentCode": "YS0100010003005012",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010003005017",
    "name": "2026年 Y-ZNWN",
    "parentCode": "YS0100010003005",
    "budget": 55600,
    "executed": null
  },
  {
    "code": "YS0100010003005017002",
    "name": "2026年 Y-ZNWN 评审费",
    "parentCode": "YS0100010003005017",
    "budget": 34000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005017003",
    "name": "2026年 Y-ZNWN 组织协调费",
    "parentCode": "YS0100010003005017",
    "budget": 2000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005017004",
    "name": "2026年 Y-ZNWN 不可预见费",
    "parentCode": "YS0100010003005017",
    "budget": 5000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005017005",
    "name": "2026年 Y-ZNWN 专家咨询费",
    "parentCode": "YS0100010003005017",
    "budget": 14600,
    "executed": null
  },
  {
    "code": "YS0100010003005018",
    "name": "2026年 YY23002-JGLY",
    "parentCode": "YS0100010003005",
    "budget": 507080,
    "executed": null
  },
  {
    "code": "YS0100010003005018001",
    "name": "2026年 YY23002-JGLY 材料费",
    "parentCode": "YS0100010003005018",
    "budget": 63280,
    "executed": null
  },
  {
    "code": "YS0100010003005018002",
    "name": "2026年 YY23002-JGLY 外协费",
    "parentCode": "YS0100010003005018",
    "budget": 336800,
    "executed": null
  },
  {
    "code": "YS0100010003005018003",
    "name": "2026年 YY23002-JGLY 差旅费",
    "parentCode": "YS0100010003005018",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010003005018004",
    "name": "2026年 YY23002-JGLY 专家咨询费",
    "parentCode": "YS0100010003005018",
    "budget": 30000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005018005",
    "name": "2026年 YY23002-JGLY 试验费",
    "parentCode": "YS0100010003005018",
    "budget": 35000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005018006",
    "name": "2026年 YY23002-JGLY 评审费",
    "parentCode": "YS0100010003005018",
    "budget": 42000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005019",
    "name": "ZY23002-GJGM",
    "parentCode": "YS0100010003005",
    "budget": 775000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005019001",
    "name": "ZY23002-GJGM 外协费",
    "parentCode": "YS0100010003005019",
    "budget": 670000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005019002",
    "name": "ZY23002-GJGM 差旅费",
    "parentCode": "YS0100010003005019",
    "budget": 30000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005019003",
    "name": "ZY23002-GJGM 评审费",
    "parentCode": "YS0100010003005019",
    "budget": 10000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005019004",
    "name": "ZY23002-GJGM 组织协调费",
    "parentCode": "YS0100010003005019",
    "budget": 5000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005019005",
    "name": "ZY23002-GJGM 专家咨询费",
    "parentCode": "YS0100010003005019",
    "budget": 60000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005021",
    "name": "YY24001-GJQDQ",
    "parentCode": "YS0100010003005",
    "budget": 485300,
    "executed": 8188.4
  },
  {
    "code": "YS0100010003005021001",
    "name": "YY24001-GJQDQ 材料费",
    "parentCode": "YS0100010003005021",
    "budget": 41100,
    "executed": null
  },
  {
    "code": "YS0100010003005021002",
    "name": "YY24001-GJQDQ 外协费",
    "parentCode": "YS0100010003005021",
    "budget": 340300,
    "executed": 900
  },
  {
    "code": "YS0100010003005021003",
    "name": "YY24001-GJQDQ 差旅费",
    "parentCode": "YS0100010003005021",
    "budget": 17500,
    "executed": 7230
  },
  {
    "code": "YS0100010003005021004",
    "name": "YY24001-GJQDQ 评审费",
    "parentCode": "YS0100010003005021",
    "budget": 48000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005021005",
    "name": "YY24001-GJQDQ 专家咨询费",
    "parentCode": "YS0100010003005021",
    "budget": 8500,
    "executed": null
  },
  {
    "code": "YS0100010003005021006",
    "name": "YY24001-GJQDQ 试验费",
    "parentCode": "YS0100010003005021",
    "budget": 29900,
    "executed": 58.4
  },
  {
    "code": "YS0100010003005022",
    "name": "YY25001-DGZQ",
    "parentCode": "YS0100010003005",
    "budget": 145300,
    "executed": null
  },
  {
    "code": "YS0100010003005022001",
    "name": "YY25001-DGZQ 外协费",
    "parentCode": "YS0100010003005022",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010003005022002",
    "name": "YY25001-DGZQ 差旅费",
    "parentCode": "YS0100010003005022",
    "budget": 107800,
    "executed": null
  },
  {
    "code": "YS0100010003005022003",
    "name": "YY25001-DGZQ 评审费",
    "parentCode": "YS0100010003005022",
    "budget": 15000.0,
    "executed": null
  },
  {
    "code": "YS0100010003005022004",
    "name": "YY25001-DGZQ 发运运杂费",
    "parentCode": "YS0100010003005022",
    "budget": 22500,
    "executed": null
  },
  {
    "code": "YS0100010004",
    "name": "型号项目",
    "parentCode": "YS01",
    "budget": 78826184.03,
    "executed": 11376648.74
  },
  {
    "code": "YS0100010004005",
    "name": "2026年型号项目",
    "parentCode": "YS0100010004",
    "budget": 78826184.03,
    "executed": 11376648.74
  },
  {
    "code": "YS0100010004005003",
    "name": "2026年 QX-1",
    "parentCode": "YS0100010004005",
    "budget": 7200,
    "executed": null
  },
  {
    "code": "YS0100010004005003002",
    "name": "2026年 QX-1 外协费",
    "parentCode": "YS0100010004005003",
    "budget": 7200,
    "executed": null
  },
  {
    "code": "YS0100010004005004",
    "name": "2026年 MD-1",
    "parentCode": "YS0100010004005",
    "budget": 81000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005004002",
    "name": "2026年 MD-1 外协费",
    "parentCode": "YS0100010004005004",
    "budget": 81000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005004002001",
    "name": "2026年 MD-1 外协费-整星结构加工",
    "parentCode": "YS0100010004005004002",
    "budget": 81000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005007",
    "name": "2026年 HN-1",
    "parentCode": "YS0100010004005",
    "budget": 1138400,
    "executed": null
  },
  {
    "code": "YS0100010004005007001",
    "name": "2026年 HN-1 材料费",
    "parentCode": "YS0100010004005007",
    "budget": 1084400,
    "executed": null
  },
  {
    "code": "YS0100010004005007001001",
    "name": "2026年 HN-1 材料费-相机载荷",
    "parentCode": "YS0100010004005007001",
    "budget": 904400,
    "executed": null
  },
  {
    "code": "YS0100010004005007001002",
    "name": "2026年 HN-1 材料费-电源控制",
    "parentCode": "YS0100010004005007001",
    "budget": 60000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005007001003",
    "name": "2026年 HN-1 材料费-X数传组件",
    "parentCode": "YS0100010004005007001",
    "budget": 120000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005007002",
    "name": "2026年 HN-1 外协费",
    "parentCode": "YS0100010004005007",
    "budget": 54000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005007002001",
    "name": "2026年 HN-1 外协费-整星结构加工",
    "parentCode": "YS0100010004005007002",
    "budget": 54000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005008",
    "name": "2026年 YY21001-JKW",
    "parentCode": "YS0100010004005",
    "budget": 1549000.0,
    "executed": 60000.0
  },
  {
    "code": "YS0100010004005008001",
    "name": "2026年 YY21001-JKW 材料费",
    "parentCode": "YS0100010004005008",
    "budget": 205000.0,
    "executed": 60000.0
  },
  {
    "code": "YS0100010004005008001008",
    "name": "2026年 YY21001-JKW 材料费-星敏感器",
    "parentCode": "YS0100010004005008001",
    "budget": 60000.0,
    "executed": 60000.0
  },
  {
    "code": "YS0100010004005008001011",
    "name": "2026年 YY21001-JKW 材料费-锂离子蓄电池组",
    "parentCode": "YS0100010004005008001",
    "budget": 67800,
    "executed": null
  },
  {
    "code": "YS0100010004005008001012",
    "name": "2026年 YY21001-JKW 材料费-太阳电池阵",
    "parentCode": "YS0100010004005008001",
    "budget": 77200,
    "executed": null
  },
  {
    "code": "YS0100010004005008002",
    "name": "2026年 YY21001-JKW 外协费",
    "parentCode": "YS0100010004005008",
    "budget": 1344000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005008002005",
    "name": "2026年 YY21001-JKW 外协费-加解密",
    "parentCode": "YS0100010004005008002",
    "budget": 500000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005008002006",
    "name": "2026年 YY21001-JKW 外协费-29所载荷",
    "parentCode": "YS0100010004005008002",
    "budget": 700000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005008002007",
    "name": "2026年 YY21001-JKW 外协费-星间接入单元",
    "parentCode": "YS0100010004005008002",
    "budget": 144000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005009",
    "name": "2026年 XH22001-DJCP-1",
    "parentCode": "YS0100010004005",
    "budget": 292600,
    "executed": 263800
  },
  {
    "code": "YS0100010004005009001",
    "name": "2026年 XH22001-DJCP-1 材料费",
    "parentCode": "YS0100010004005009",
    "budget": 263800,
    "executed": 263800
  },
  {
    "code": "YS0100010004005009001001",
    "name": "2026年 XH22001-DJCP-1 材料费-太阳电池阵",
    "parentCode": "YS0100010004005009001",
    "budget": 263800,
    "executed": 263800
  },
  {
    "code": "YS0100010004005009002",
    "name": "2026年 XH22001-DJCP-1 外协费",
    "parentCode": "YS0100010004005009",
    "budget": 28800,
    "executed": null
  },
  {
    "code": "YS0100010004005009002001",
    "name": "2026年 XH22001-DJCP-1 外协费-太阳翼展开机构",
    "parentCode": "YS0100010004005009002",
    "budget": 28800,
    "executed": null
  },
  {
    "code": "YS0100010004005010",
    "name": "2026年 XH22002-DJCP-2",
    "parentCode": "YS0100010004005",
    "budget": 34291972,
    "executed": 4978833.8
  },
  {
    "code": "YS0100010004005010001",
    "name": "2026年 XH22002-DJCP-2 材料费",
    "parentCode": "YS0100010004005010",
    "budget": 30197150,
    "executed": 3998000.0
  },
  {
    "code": "YS0100010004005010001001",
    "name": "2026年 XH22002-DJCP-2 材料费-北斗短报文",
    "parentCode": "YS0100010004005010001",
    "budget": 925000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005010001003",
    "name": "2026年 XH22002-DJCP-2 材料费-高频电缆",
    "parentCode": "YS0100010004005010001",
    "budget": 146150,
    "executed": null
  },
  {
    "code": "YS0100010004005010001004",
    "name": "2026年 XH22002-DJCP-2 材料费-蓄电池组",
    "parentCode": "YS0100010004005010001",
    "budget": 450000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005010001005",
    "name": "2026年 XH22002-DJCP-2 材料费-太阳电池阵",
    "parentCode": "YS0100010004005010001",
    "budget": 5280000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005010001006",
    "name": "2026年 XH22002-DJCP-2 材料费-星敏感器",
    "parentCode": "YS0100010004005010001",
    "budget": 1960000.0,
    "executed": 140000.0
  },
  {
    "code": "YS0100010004005010001007",
    "name": "2026年 XH22002-DJCP-2 材料费-三轴MEMS陀螺",
    "parentCode": "YS0100010004005010001",
    "budget": 1032000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005010001008",
    "name": "2026年 XH22002-DJCP-2 材料费-光纤陀螺",
    "parentCode": "YS0100010004005010001",
    "budget": 50000.0,
    "executed": 50000.0
  },
  {
    "code": "YS0100010004005010001009",
    "name": "2026年 XH22002-DJCP-2 材料费-动量轮",
    "parentCode": "YS0100010004005010001",
    "budget": 3808000.0,
    "executed": 3808000.0
  },
  {
    "code": "YS0100010004005010001010",
    "name": "2026年 XH22002-DJCP-2 材料费-电推进模块",
    "parentCode": "YS0100010004005010001",
    "budget": 7100400,
    "executed": null
  },
  {
    "code": "YS0100010004005010001011",
    "name": "2026年 XH22002-DJCP-2 材料费-SADA模块",
    "parentCode": "YS0100010004005010001",
    "budget": 9288000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005010001012",
    "name": "2026年 XH22002-DJCP-2 材料费-太阳敏感器",
    "parentCode": "YS0100010004005010001",
    "budget": 157600,
    "executed": null
  },
  {
    "code": "YS0100010004005010002",
    "name": "2026年 XH22002-DJCP-2 外协费",
    "parentCode": "YS0100010004005010",
    "budget": 3473562,
    "executed": 459840
  },
  {
    "code": "YS0100010004005010002001",
    "name": "2026年 XH22002-DJCP-2 外协费-整星主结构加工",
    "parentCode": "YS0100010004005010002",
    "budget": 348000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005010002002",
    "name": "2026年 XH22002-DJCP-2 外协费-结构热控喷涂",
    "parentCode": "YS0100010004005010002",
    "budget": 630000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005010002003",
    "name": "2026年 XH22002-DJCP-2 外协费-太阳翼柔性铰链",
    "parentCode": "YS0100010004005010002",
    "budget": 51200,
    "executed": null
  },
  {
    "code": "YS0100010004005010002004",
    "name": "2026年 XH22002-DJCP-2 外协费-太阳翼锁紧释放装置",
    "parentCode": "YS0100010004005010002",
    "budget": 1152000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005010002005",
    "name": "2026年 XH22002-DJCP-2 外协费-热控外协",
    "parentCode": "YS0100010004005010002",
    "budget": 88000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005010002007",
    "name": "2026年 XH22002-DJCP-2 外协费-总装直属件",
    "parentCode": "YS0100010004005010002",
    "budget": 284662,
    "executed": null
  },
  {
    "code": "YS0100010004005010002008",
    "name": "2026年 XH22002-DJCP-2 外协费-组网星02组铰链",
    "parentCode": "YS0100010004005010002",
    "budget": 919700,
    "executed": 459840
  },
  {
    "code": "YS0100010004005010003",
    "name": "2026年 XH22002-DJCP-2 专用费",
    "parentCode": "YS0100010004005010",
    "budget": 436960,
    "executed": 409726.12
  },
  {
    "code": "YS0100010004005010003005",
    "name": "2026年 XH22002-DJCP-2 专用费-整星水平吊具及吊块",
    "parentCode": "YS0100010004005010003",
    "budget": 6700,
    "executed": 6700
  },
  {
    "code": "YS0100010004005010003006",
    "name": "2026年 XH22002-DJCP-2 专用费-整星垂直吊具及吊块",
    "parentCode": "YS0100010004005010003",
    "budget": 3750,
    "executed": 3750
  },
  {
    "code": "YS0100010004005010003007",
    "name": "2026年 XH22002-DJCP-2 专用费-整星振动工装",
    "parentCode": "YS0100010004005010003",
    "budget": 850,
    "executed": 850
  },
  {
    "code": "YS0100010004005010003010",
    "name": "2026年 XH22002-DJCP-2 专用费-零星加工",
    "parentCode": "YS0100010004005010003",
    "budget": 2360,
    "executed": 2360
  },
  {
    "code": "YS0100010004005010003011",
    "name": "2026年 XH22002-DJCP-2 专用费-发射场及飞控",
    "parentCode": "YS0100010004005010003",
    "budget": 423300,
    "executed": 396066.12
  },
  {
    "code": "YS0100010004005010004",
    "name": "2026年 XH22002-DJCP-2 差旅费",
    "parentCode": "YS0100010004005010",
    "budget": 66000.0,
    "executed": 63824.71
  },
  {
    "code": "YS0100010004005010005",
    "name": "2026年 XH22002-DJCP-2 会议费",
    "parentCode": "YS0100010004005010",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005010006",
    "name": "2026年 XH22002-DJCP-2 评审费",
    "parentCode": "YS0100010004005010",
    "budget": 14500,
    "executed": 14500
  },
  {
    "code": "YS0100010004005010007",
    "name": "2026年 XH22002-DJCP-2 专家咨询费",
    "parentCode": "YS0100010004005010",
    "budget": 11900,
    "executed": null
  },
  {
    "code": "YS0100010004005010008",
    "name": "2026年 XH22002-DJCP-2 发运运杂",
    "parentCode": "YS0100010004005010",
    "budget": 25500,
    "executed": 19415
  },
  {
    "code": "YS0100010004005010009",
    "name": "2026年 XH22002-DJCP-2 组织协调费",
    "parentCode": "YS0100010004005010",
    "budget": 23500,
    "executed": 2062.2
  },
  {
    "code": "YS0100010004005010010",
    "name": "2026年 XH22002-DJCP-2 试验费",
    "parentCode": "YS0100010004005010",
    "budget": 42900,
    "executed": 11465.77
  },
  {
    "code": "YS0100010004005010011",
    "name": "2026年 XH22002-DJCP-2 不可预见费",
    "parentCode": "YS0100010004005010",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005011",
    "name": "2026年 XH21009-DBS-1",
    "parentCode": "YS0100010004005",
    "budget": 44000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005011001",
    "name": "2026年 XH21009-DBS-1 材料费",
    "parentCode": "YS0100010004005011",
    "budget": 44000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005011001001",
    "name": "2026年 XH21009-DBS-1 材料费-星箭分离机构",
    "parentCode": "YS0100010004005011001",
    "budget": 30000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005011001002",
    "name": "2026年 XH21009-DBS-1 材料费-测控接收天线",
    "parentCode": "YS0100010004005011001",
    "budget": 7000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005011001003",
    "name": "2026年 XH21009-DBS-1 材料费-测控发射天线",
    "parentCode": "YS0100010004005011001",
    "budget": 7000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005012",
    "name": "2026年 XH21008-GBIC",
    "parentCode": "YS0100010004005",
    "budget": 156000.0,
    "executed": 156000.0
  },
  {
    "code": "YS0100010004005012001",
    "name": "2026年 XH21008-GBIC 材料费",
    "parentCode": "YS0100010004005012",
    "budget": 156000.0,
    "executed": 156000.0
  },
  {
    "code": "YS0100010004005012001005",
    "name": "2026年 XH21008-GBIC 材料费-动量轮",
    "parentCode": "YS0100010004005012001",
    "budget": 156000.0,
    "executed": 156000.0
  },
  {
    "code": "YS0100010004005014",
    "name": "2026年 QK-1",
    "parentCode": "YS0100010004005",
    "budget": 24000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005014002",
    "name": "2026年 XH22003-QK-1 外协费",
    "parentCode": "YS0100010004005014",
    "budget": 24000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005014002001",
    "name": "2026年 XH22003-QK-1 外协费-GNSS导航模块",
    "parentCode": "YS0100010004005014002",
    "budget": 24000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005016",
    "name": "2026年 XH21004-PC-ZD",
    "parentCode": "YS0100010004005",
    "budget": 3018000.0,
    "executed": 233101.98
  },
  {
    "code": "YS0100010004005016002",
    "name": "2026年 XH21004-PC-ZD 外协费",
    "parentCode": "YS0100010004005016",
    "budget": 3018000.0,
    "executed": 233101.98
  },
  {
    "code": "YS0100010004005016002001",
    "name": "2026年 XH21004-PC-ZD 外协费-电源控制模块研制",
    "parentCode": "YS0100010004005016002",
    "budget": 2244000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005016002003",
    "name": "2026年 XH21004-PC-ZD 外协费-X频段测控模块研制",
    "parentCode": "YS0100010004005016002",
    "budget": 324000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005016002004",
    "name": "2026年 XH21004-PC-ZD 外协费-X频段测控数传模块研制",
    "parentCode": "YS0100010004005016002",
    "budget": 450000.0,
    "executed": 233101.98
  },
  {
    "code": "YS0100010004005020",
    "name": "2026年 YY22001-WH-1",
    "parentCode": "YS0100010004005",
    "budget": 165700,
    "executed": 55000.0
  },
  {
    "code": "YS0100010004005020001006",
    "name": "2026年 YY22001-WH-1 外协费-太阳电池阵",
    "parentCode": "YS0100010004005020",
    "budget": 55000.0,
    "executed": 55000.0
  },
  {
    "code": "YS0100010004005020001007",
    "name": "2026年 YY22001-WH-1 外协费-星敏感器A、B",
    "parentCode": "YS0100010004005020",
    "budget": 80000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005020001013",
    "name": "2026年 YY22001-WH-1 外协费-电推进模块",
    "parentCode": "YS0100010004005020",
    "budget": 30700,
    "executed": null
  },
  {
    "code": "YS0100010004005021",
    "name": "2026年 XH22004-DFHY-1",
    "parentCode": "YS0100010004005",
    "budget": 3080000.0,
    "executed": 30000.0
  },
  {
    "code": "YS0100010004005021001",
    "name": "2026年 XH22004-DFHY-1 外协费",
    "parentCode": "YS0100010004005021",
    "budget": 3080000.0,
    "executed": 30000.0
  },
  {
    "code": "YS0100010004005021001009",
    "name": "2026年 XH22004-DFHY-1 外协费-星敏感器1",
    "parentCode": "YS0100010004005021001",
    "budget": 30000.0,
    "executed": 30000.0
  },
  {
    "code": "YS0100010004005021001011",
    "name": "2026年 XH22004-DFHY-1 外协费-三轴光纤陀螺",
    "parentCode": "YS0100010004005021001",
    "budget": 50000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005021001013",
    "name": "2026年 XH22004-DFHY-1 外协费-电推进",
    "parentCode": "YS0100010004005021001",
    "budget": 60000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005021001014",
    "name": "2026年 XH22004-DFHY-1 外协费-高分相机",
    "parentCode": "YS0100010004005021001",
    "budget": 2100000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005021001016",
    "name": "2026年 XH22004-DFHY-1 外协费-压缩模块",
    "parentCode": "YS0100010004005021001",
    "budget": 700000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005021001018",
    "name": "2026年 XH22004-DFHY-1 外协费-锂离子蓄电池组",
    "parentCode": "YS0100010004005021001",
    "budget": 5000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005021001019",
    "name": "2026年 XH22004-DFHY-1 外协费-太阳电池阵",
    "parentCode": "YS0100010004005021001",
    "budget": 135000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023",
    "name": "2026年 XH23001-SVNeo-01",
    "parentCode": "YS0100010004005",
    "budget": 10595014,
    "executed": 147957.83
  },
  {
    "code": "YS0100010004005023002",
    "name": "2026年 XH23001-SVNeo-01 外协费",
    "parentCode": "YS0100010004005023",
    "budget": 9714089,
    "executed": 79800
  },
  {
    "code": "YS0100010004005023002001",
    "name": "2026年 XH23001-SVNeo-01 外协费-整星主结构",
    "parentCode": "YS0100010004005023002",
    "budget": 950000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002002",
    "name": "2026年 XH23001-SVNeo-01 外协费-整星结构表面处理",
    "parentCode": "YS0100010004005023002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005023002003",
    "name": "2026年 XH23001-SVNeo-01 外协费-总装直属件",
    "parentCode": "YS0100010004005023002",
    "budget": 239839,
    "executed": null
  },
  {
    "code": "YS0100010004005023002004",
    "name": "2026年 XH23001-SVNeo-01 外协费-太阳翼铰链及压紧释放机构",
    "parentCode": "YS0100010004005023002",
    "budget": 140000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002005",
    "name": "2026年 XH23001-SVNeo-01 外协费-CMG减震器",
    "parentCode": "YS0100010004005023002",
    "budget": 648000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002006",
    "name": "2026年 XH23001-SVNeo-01 外协费-太阳翼支撑杆",
    "parentCode": "YS0100010004005023002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005023002007",
    "name": "2026年 XH23001-SVNeo-01 外协费-综合电子组件",
    "parentCode": "YS0100010004005023002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005023002008",
    "name": "2026年 XH23001-SVNeo-01 外协费-GNSS接收机",
    "parentCode": "YS0100010004005023002",
    "budget": 1300000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002009",
    "name": "2026年 XH23001-SVNeo-01 外协费-X测控接收天线",
    "parentCode": "YS0100010004005023002",
    "budget": 120000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002010",
    "name": "2026年 XH23001-SVNeo-01 外协费-X测控发射天线",
    "parentCode": "YS0100010004005023002",
    "budget": 120000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002011",
    "name": "2026年 XH23001-SVNeo-01 外协费-S测控接收天线",
    "parentCode": "YS0100010004005023002",
    "budget": 68000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002012",
    "name": "2026年 XH23001-SVNeo-01 外协费-S测控发射天线",
    "parentCode": "YS0100010004005023002",
    "budget": 68000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002013",
    "name": "2026年 XH23001-SVNeo-01 外协费-GNSS天线",
    "parentCode": "YS0100010004005023002",
    "budget": 240000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002014",
    "name": "2026年 XH23001-SVNeo-01 外协费-高频电缆",
    "parentCode": "YS0100010004005023002",
    "budget": 20460,
    "executed": null
  },
  {
    "code": "YS0100010004005023002015",
    "name": "2026年 XH23001-SVNeo-01 外协费-功率调节单元",
    "parentCode": "YS0100010004005023002",
    "budget": 1596000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002016",
    "name": "2026年 XH23001-SVNeo-01 外协费-智能处理单元",
    "parentCode": "YS0100010004005023002",
    "budget": 800000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002017",
    "name": "2026年 XH23001-SVNeo-01 外协费-太阳敏感器B",
    "parentCode": "YS0100010004005023002",
    "budget": 60000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002018",
    "name": "2026年 XH23001-SVNeo-01 外协费-星敏感器",
    "parentCode": "YS0100010004005023002",
    "budget": 1680000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002019",
    "name": "2026年 XH23001-SVNeo-01 外协费-三轴磁强计",
    "parentCode": "YS0100010004005023002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005023002020",
    "name": "2026年 XH23001-SVNeo-01 外协费-三轴光纤陀螺A",
    "parentCode": "YS0100010004005023002",
    "budget": 300000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002021",
    "name": "2026年 XH23001-SVNeo-01 外协费-三轴光纤陀螺B",
    "parentCode": "YS0100010004005023002",
    "budget": 112000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023002022",
    "name": "2026年 XH23001-SVNeo-01 外协费-100Am2磁力矩器",
    "parentCode": "YS0100010004005023002",
    "budget": 62400,
    "executed": null
  },
  {
    "code": "YS0100010004005023002023",
    "name": "2026年 XH23001-SVNeo-01 外协费-控制力矩陀螺",
    "parentCode": "YS0100010004005023002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005023002024",
    "name": "2026年 XH23001-SVNeo-01 外协费-电推进",
    "parentCode": "YS0100010004005023002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005023002025",
    "name": "2026年 XH23001-SVNeo-01 外协费-光学相机",
    "parentCode": "YS0100010004005023002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005023002026",
    "name": "2026年 XH23001-SVNeo-01 外协费-数传组件（含模块、压缩固存、天线及电缆）",
    "parentCode": "YS0100010004005023002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005023002027",
    "name": "2026年 XH23001-SVNeo-01 外协费-锂离子蓄电池组",
    "parentCode": "YS0100010004005023002",
    "budget": 235600,
    "executed": null
  },
  {
    "code": "YS0100010004005023002028",
    "name": "2026年 XH23001-SVNeo-01 外协费-太阳电池阵（含基板）",
    "parentCode": "YS0100010004005023002",
    "budget": 826690,
    "executed": null
  },
  {
    "code": "YS0100010004005023002029",
    "name": "2026年 XH23001-SVNeo-01 外协费-整星异地AIT工作",
    "parentCode": "YS0100010004005023002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005023002030",
    "name": "2026年 XH23001-SVNeo-01 外协费-测控单机",
    "parentCode": "YS0100010004005023002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005023002031",
    "name": "2026年 XH23001-SVNeo-01 外协费-热控外协",
    "parentCode": "YS0100010004005023002",
    "budget": 47300,
    "executed": null
  },
  {
    "code": "YS0100010004005023002032",
    "name": "2026年 XH23001-SVNeo-01 外协费-接口扩展板补投",
    "parentCode": "YS0100010004005023002",
    "budget": 79800,
    "executed": 79800
  },
  {
    "code": "YS0100010004005023003",
    "name": "2026年 XH23001-SVNeo-01 专用费",
    "parentCode": "YS0100010004005023",
    "budget": 357875,
    "executed": null
  },
  {
    "code": "YS0100010004005023003002",
    "name": "2026年 XH23001-SVNeo-01 专用费-单机结构模拟件",
    "parentCode": "YS0100010004005023003",
    "budget": 9875,
    "executed": null
  },
  {
    "code": "YS0100010004005023003006",
    "name": "2026年 XH23001-SVNeo-01 专用费-高分辨数传及相机整星图像快视软件",
    "parentCode": "YS0100010004005023003",
    "budget": 348000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005023004",
    "name": "2026年 XH23001-SVNeo-01 差旅费",
    "parentCode": "YS0100010004005023",
    "budget": 242600,
    "executed": 59395.05
  },
  {
    "code": "YS0100010004005023005",
    "name": "2026年 XH23001-SVNeo-01 会议费",
    "parentCode": "YS0100010004005023",
    "budget": 24300,
    "executed": null
  },
  {
    "code": "YS0100010004005023006",
    "name": "2026年 XH23001-SVNeo-01 评审费",
    "parentCode": "YS0100010004005023",
    "budget": 62300,
    "executed": null
  },
  {
    "code": "YS0100010004005023007",
    "name": "2026年 XH23001-SVNeo-01 专家咨询费",
    "parentCode": "YS0100010004005023",
    "budget": 69150,
    "executed": null
  },
  {
    "code": "YS0100010004005023008",
    "name": "2026年 XH23001-SVNeo-01 发运运费",
    "parentCode": "YS0100010004005023",
    "budget": 8150,
    "executed": 2736
  },
  {
    "code": "YS0100010004005023009",
    "name": "2026年 XH23001-SVNeo-01 组织协调费",
    "parentCode": "YS0100010004005023",
    "budget": 62200,
    "executed": 1778
  },
  {
    "code": "YS0100010004005023010",
    "name": "2026年 XH23001-SVNeo-01 试验费",
    "parentCode": "YS0100010004005023",
    "budget": 54350,
    "executed": 4248.78
  },
  {
    "code": "YS0100010004005024",
    "name": "XH23002－TMP－1",
    "parentCode": "YS0100010004005",
    "budget": 2880300,
    "executed": null
  },
  {
    "code": "YS0100010004005024001",
    "name": "XH23002－TMP－1 材料费",
    "parentCode": "YS0100010004005024",
    "budget": 2390300,
    "executed": null
  },
  {
    "code": "YS0100010004005024001001",
    "name": "XH23002－TMP－1 材料费-X测控天线射频电缆",
    "parentCode": "YS0100010004005024001",
    "budget": 900,
    "executed": null
  },
  {
    "code": "YS0100010004005024001002",
    "name": "XH23002－TMP－1 材料费-太阳敏感器B",
    "parentCode": "YS0100010004005024001",
    "budget": 26400,
    "executed": null
  },
  {
    "code": "YS0100010004005024001003",
    "name": "XH23002－TMP－1 材料费-三轴MEMS陀螺B",
    "parentCode": "YS0100010004005024001",
    "budget": 4000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005024001004",
    "name": "XH23002－TMP－1 材料费-数传分系统（含数传天线及高频电缆）",
    "parentCode": "YS0100010004005024001",
    "budget": 2125000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005024001005",
    "name": "XH23002－TMP－1 材料费-星敏感器A/B",
    "parentCode": "YS0100010004005024001",
    "budget": 234000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005024002",
    "name": "XH23002－TMP－1 外协费",
    "parentCode": "YS0100010004005024",
    "budget": 396000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005024002001",
    "name": "XH23002－TMP－1 外协费-整星结构加工(含舱板表面处理喷漆)",
    "parentCode": "YS0100010004005024002",
    "budget": 396000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005024002002",
    "name": "XH23002－TMP－1 外协费-热控外协",
    "parentCode": "YS0100010004005024002",
    "budget": null,
    "executed": null
  },
  {
    "code": "YS0100010004005024004",
    "name": "XH23002－TMP－1 差旅费",
    "parentCode": "YS0100010004005024",
    "budget": 60000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005024005",
    "name": "XH23002－TMP－1 会议费",
    "parentCode": "YS0100010004005024",
    "budget": 5000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005024006",
    "name": "XH23002－TMP－1 评审费",
    "parentCode": "YS0100010004005024",
    "budget": 5000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005024009",
    "name": "XH23002－TMP－1 组织协调费",
    "parentCode": "YS0100010004005024",
    "budget": 10000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005024010",
    "name": "XH23002－TMP－1 试验费",
    "parentCode": "YS0100010004005024",
    "budget": 14000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005025",
    "name": "XH24001－IRSS-1",
    "parentCode": "YS0100010004005",
    "budget": 1252400,
    "executed": 60000.0
  },
  {
    "code": "YS0100010004005025001",
    "name": "XH24001－IRSS-1 材料费",
    "parentCode": "YS0100010004005025",
    "budget": 569600,
    "executed": 60000.0
  },
  {
    "code": "YS0100010004005025001002",
    "name": "XH24001－IRSS-1 材料费-铰链与压紧释放机构",
    "parentCode": "YS0100010004005025001",
    "budget": 30000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005025001003",
    "name": "XH24001－IRSS-1 材料费-GNSS天线",
    "parentCode": "YS0100010004005025001",
    "budget": 800,
    "executed": null
  },
  {
    "code": "YS0100010004005025001004",
    "name": "XH24001－IRSS-1 材料费-射频电缆",
    "parentCode": "YS0100010004005025001",
    "budget": 6000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005025001005",
    "name": "XH24001－IRSS-1 材料费-太阳敏感器",
    "parentCode": "YS0100010004005025001",
    "budget": 8800,
    "executed": null
  },
  {
    "code": "YS0100010004005025001006",
    "name": "XH24001－IRSS-1 材料费-三轴光纤陀螺",
    "parentCode": "YS0100010004005025001",
    "budget": 60000.0,
    "executed": 60000.0
  },
  {
    "code": "YS0100010004005025001007",
    "name": "XH24001－IRSS-1 材料费-电推进模块",
    "parentCode": "YS0100010004005025001",
    "budget": 30000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005025001008",
    "name": "XH24001－IRSS-1 材料费-数传分系统（含数传天线及高频电缆）",
    "parentCode": "YS0100010004005025001",
    "budget": 320000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005025001009",
    "name": "XH24001－IRSS-1 材料费-太阳电池阵",
    "parentCode": "YS0100010004005025001",
    "budget": 114000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005025002",
    "name": "XH24001－IRSS-1 外协费",
    "parentCode": "YS0100010004005025",
    "budget": 449500,
    "executed": null
  },
  {
    "code": "YS0100010004005025002001",
    "name": "XH24001－IRSS-1 外协费-整星结构加工",
    "parentCode": "YS0100010004005025002",
    "budget": 299500,
    "executed": null
  },
  {
    "code": "YS0100010004005025002002",
    "name": "XH24001－IRSS-1 外协费-舱板表面处理喷漆",
    "parentCode": "YS0100010004005025002",
    "budget": 150000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005025003",
    "name": "XH24001－IRSS-1 专用费",
    "parentCode": "YS0100010004005025",
    "budget": 233300,
    "executed": null
  },
  {
    "code": "YS0100010004005025003001",
    "name": "XH24001－IRSS-1 专用费-地面支持设备（含改造）",
    "parentCode": "YS0100010004005025003",
    "budget": 500,
    "executed": null
  },
  {
    "code": "YS0100010004005025003003",
    "name": "XH24001－IRSS-1 专用费-发射场相关费用",
    "parentCode": "YS0100010004005025003",
    "budget": 232800,
    "executed": null
  },
  {
    "code": "YS0100010004005026",
    "name": "2026年 XH24002-CM-mobile03",
    "parentCode": "YS0100010004005",
    "budget": 20250598.03,
    "executed": 5391955.13
  },
  {
    "code": "YS0100010004005026001",
    "name": "2026年 XH24002-CM-mobile03 材料费",
    "parentCode": "YS0100010004005026",
    "budget": 114500,
    "executed": null
  },
  {
    "code": "YS0100010004005026001001",
    "name": "2026年 XH24002-CM-mobile03 材料费-薄膜型电加热片",
    "parentCode": "YS0100010004005026001",
    "budget": 7800,
    "executed": null
  },
  {
    "code": "YS0100010004005026001002",
    "name": "2026年 XH24002-CM-mobile03 材料费-高频电缆",
    "parentCode": "YS0100010004005026001",
    "budget": 6700,
    "executed": null
  },
  {
    "code": "YS0100010004005026001008",
    "name": "2026年 XH24002-CM-mobile03 材料费-磁力矩器",
    "parentCode": "YS0100010004005026001",
    "budget": 100000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005026002",
    "name": "2026年 XH24002-CM-mobile03 外协费",
    "parentCode": "YS0100010004005026",
    "budget": 18590000.0,
    "executed": 4848000.0
  },
  {
    "code": "YS0100010004005026002001",
    "name": "2026年 XH24002-CM-mobile03 外协费-力学试验",
    "parentCode": "YS0100010004005026002",
    "budget": 292000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005026002002",
    "name": "2026年 XH24002-CM-mobile03 外协费-噪声试验",
    "parentCode": "YS0100010004005026002",
    "budget": 90000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005026002003",
    "name": "2026年 XH24002-CM-mobile03 外协费-火箭发射服务",
    "parentCode": "YS0100010004005026002",
    "budget": 16548000.0,
    "executed": 4728000.0
  },
  {
    "code": "YS0100010004005026002004",
    "name": "2026年 XH24002-CM-mobile03 外协费-卫星在轨测运控委托费",
    "parentCode": "YS0100010004005026002",
    "budget": 1300000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005026002005",
    "name": "2026年 XH24002-CM-mobile03 外协费-KAS测控",
    "parentCode": "YS0100010004005026002",
    "budget": 360000.0,
    "executed": 120000.0
  },
  {
    "code": "YS0100010004005026003",
    "name": "2026年 XH24002-CM-mobile03 专用费",
    "parentCode": "YS0100010004005026",
    "budget": 1009320,
    "executed": 151255
  },
  {
    "code": "YS0100010004005026003001",
    "name": "2026年 XH24002-CM-mobile03 专用费-地面工装及零星技措",
    "parentCode": "YS0100010004005026003",
    "budget": 349320,
    "executed": 151255
  },
  {
    "code": "YS0100010004005026003002",
    "name": "2026年 XH24002-CM-mobile03 专用费-发射场及飞控",
    "parentCode": "YS0100010004005026003",
    "budget": 500000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005026003003",
    "name": "2026年 XH24002-CM-mobile03 专用费-发射及运输商业保险",
    "parentCode": "YS0100010004005026003",
    "budget": 160000.0,
    "executed": null
  },
  {
    "code": "YS0100010004005026004",
    "name": "2026年 XH24002-CM-mobile03 差旅费",
    "parentCode": "YS0100010004005026",
    "budget": 307341.17,
    "executed": 249396.33
  },
  {
    "code": "YS0100010004005026005",
    "name": "2026年 XH24002-CM-mobile03 会议费",
    "parentCode": "YS0100010004005026",
    "budget": 8000.0,
    "executed": 3346.59
  },
  {
    "code": "YS0100010004005026006",
    "name": "2026年 XH24002-CM-mobile03 评审费",
    "parentCode": "YS0100010004005026",
    "budget": 16000.0,
    "executed": 5500
  },
  {
    "code": "YS0100010004005026007",
    "name": "2026年 XH24002-CM-mobile03 专家咨询费",
    "parentCode": "YS0100010004005026",
    "budget": 14100,
    "executed": 5159.79
  },
  {
    "code": "YS0100010004005026008",
    "name": "2026年 XH24002-CM-mobile03 发运运杂",
    "parentCode": "YS0100010004005026",
    "budget": 143635,
    "executed": 114227.4
  },
  {
    "code": "YS0100010004005026009",
    "name": "2026年 XH24002-CM-mobile03 组织协调费",
    "parentCode": "YS0100010004005026",
    "budget": 29001.86,
    "executed": 8090.66
  },
  {
    "code": "YS0100010004005026010",
    "name": "2026年 XH24002-CM-mobile03 试验费",
    "parentCode": "YS0100010004005026",
    "budget": 18700,
    "executed": 6979.36
  }
]
