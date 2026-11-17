import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/layout/MainLayout.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: MainLayout,
      redirect: '/overview',
      children: [
        { path: 'workbench', name: 'workbench', component: () => import('@/views/HomeDashboard.vue'), meta: { title: '我的工作台' } },
        {
          path: 'ai-assistant',
          name: 'ai-assistant',
          component: () => import('@/views/AiAssistant.vue'),
          meta: { title: 'AI智能助手' },
        },
        { path: 'overview', name: 'overview', component: () => import('@/views/CompanyOverview.vue'), meta: { title: '公司经营总览', dark: true } },
        { path: 'project-board', name: 'project-board', component: () => import('@/views/ProjectList.vue'), meta: { title: '项目看板' } },
        {
          path: 'project-cockpit',
          name: 'project-cockpit',
          component: () => import('@/views/ProjectCockpit.vue'),
          meta: { title: '项目看板驾驶舱', dark: true },
        },
        { path: 'home', redirect: '/workbench' },
        { path: 'main-board', redirect: '/overview' },
        { path: 'cycle', redirect: '/overview' },
        { path: 'projects', name: 'projects', component: () => import('@/views/ProjectList.vue'), meta: { title: '项目管理' } },
        { path: 'projects/:id', name: 'project-detail', component: () => import('@/views/ProjectDetail.vue'), meta: { title: '项目详情' } },
        { path: 'contracts', name: 'contracts', component: () => import('@/views/ContractManage.vue'), meta: { title: '合同与收付款管理' } },
        {
          path: 'contract-node-history',
          name: 'contract-node-history',
          component: () => import('@/views/ContractNodeHistory.vue'),
          meta: { title: '合同节点调整履历' },
        },
        {
          path: 'progress',
          name: 'progress',
          component: () => import('@/views/ProgressManage.vue'),
          meta: { title: '项目进展上报' },
        },
        { path: 'budget/project', name: 'budget-project', component: () => import('@/views/ProjectBudget.vue'), meta: { title: '项目预算' } },
        { path: 'budget/allocate', name: 'budget-allocate', component: () => import('@/views/PlaceholderPage.vue'), meta: { title: '调拨与履约', desc: '预算调拨与履约跟踪（模拟页）' } },
        { path: 'budget/dept', redirect: '/budget/project' },
        { path: 'budget/cost', redirect: '/budget/project' },
        { path: 'hours/mine', name: 'hours-mine', component: () => import('@/views/PlaceholderPage.vue'), meta: { title: '我的工时', desc: '一期不对普通员工开放；此页为部门领导导入入口示意' } },
        { path: 'hours/query', name: 'hours-query', component: () => import('@/views/HoursQuery.vue'), meta: { title: '工时查询' } },
        { path: 'finance', name: 'finance', component: () => import('@/views/FinanceExpense.vue'), meta: { title: '财务支出' } },
        { path: 'sync-log', name: 'sync-log', component: () => import('@/views/SyncLog.vue'), meta: { title: '同步日志' } },
        { path: 'approvals', name: 'approvals', component: () => import('@/views/ApprovalCenter.vue'), meta: { title: '审批中心' } },
        {
          path: 'system/config',
          name: 'system-config',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '基础配置', desc: '角色权限、预算科目、审批流、预警阈值等系统配置（模拟占位）' },
        },
      ],
    },
  ],
})

export default router
