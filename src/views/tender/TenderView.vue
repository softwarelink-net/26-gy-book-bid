<script setup lang="ts">
const sections = [
  { title: '1. 标题', body: '广元市利州中等专业学校图书及相关管理系统采购项目招标公告' },
  { title: '2. 项目发包方', body: '广元市利州中等专业学校' },
  { title: '3. 项目编号', body: 'N5108012026000133' },
  { title: '4. 项目发布时间', body: '2026-08-18 11:26' },
  {
    title: '5. 关键词',
    body: '广元利州中专, 图书采购, 图书馆管理系统, 出版物经营许可, N5108012026000133, 四川政府采购, 智慧校园',
  },
  {
    title: '6. 摘要',
    body: '广元市利州中等专业学校公开招标图书及相关管理系统采购项目，预算金额与最高限价为551,500.00元，采购代理机构为四川亿扬招投标代理有限公司。供应商须具备有效的《中华人民共和国出版物经营许可证》，工期为自合同签订之日起60日历天，投标文件提交截止时间为2026年9月8日09:30。',
  },
]

const techPoints = [
  'ISBN 与中国图书馆分类法（中图法）智能自动编目：支持元数据快速解析、索书号生成与条码标签打印。',
  '图书借还流通与阶梯式逾期信用管理：扫码秒级借还流转、到期自动提醒与损毁赔偿闭环。',
  '中职特色专业群荐购与阅读榜单：集成机械、电工、学前教育等特色专业选书向导与读者互动。',
  '信创国密脱敏与极简 Serverless 架构：师生隐私国密 SM4 动态脱敏，基于 Cloudflare Workers + D1 实现低成本零运维。',
]

const innovations = [
  '中职院校书香阅读数字孪生看板：多维度宏观呈现各专业班级借阅活跃度、藏书利用率与生均图书达标指数。',
  '共享 Worker 独立隔离架构：严格保证独立 R2 桶与 D1 表前缀，确保单站点更新绝不干扰平台其他业务站点。',
]
</script>

<template>
  <article class="panel mx-auto max-w-4xl overflow-hidden">
    <div class="bg-gradient-to-r from-library-950 via-library-700 to-cyan-600 px-6 py-8 text-white md:px-10">
      <div class="text-xs tracking-widest text-sky-200">公开招标公告 · 社会公众免密查阅</div>
      <h1 class="mt-2 font-display text-2xl font-bold leading-snug md:text-3xl">
        广元市利州中等专业学校图书及相关管理系统采购项目招标公告
      </h1>
      <div class="mt-4 flex flex-wrap gap-3 text-sm text-sky-100">
        <span class="rounded bg-white/15 px-2.5 py-1">编号 N5108012026000133</span>
        <span class="rounded bg-white/15 px-2.5 py-1">预算 ¥551,500.00</span>
        <span class="rounded bg-white/15 px-2.5 py-1">截止 2026-09-08 09:30</span>
      </div>
    </div>

    <div class="space-y-6 px-6 py-8 md:px-10">
      <section v-for="s in sections" :key="s.title">
        <h2 class="text-sm font-bold text-library-800">{{ s.title }}</h2>
        <p class="mt-2 text-sm leading-relaxed text-slate-700">{{ s.body }}</p>
      </section>

      <section>
        <h2 class="text-sm font-bold text-library-800">7. 技术要点</h2>
        <ul class="mt-2 space-y-2">
          <li v-for="(t, i) in techPoints" :key="i" class="flex gap-2 text-sm leading-relaxed text-slate-700">
            <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-library-500" />
            {{ t }}
          </li>
        </ul>
      </section>

      <section>
        <h2 class="text-sm font-bold text-library-800">8. 技术创新性</h2>
        <ul class="mt-2 space-y-2">
          <li v-for="(t, i) in innovations" :key="i" class="flex gap-2 text-sm leading-relaxed text-slate-700">
            <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
            {{ t }}
          </li>
        </ul>
      </section>

      <section class="rounded-xl border border-sky-100 bg-sky-50/80 p-5">
        <h2 class="text-sm font-bold text-library-900">四川省政府采购一体化平台电子交易系统 · 投标指引</h2>
        <ol class="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
          <li>登录四川省政府采购一体化平台，检索项目编号 <strong>N5108012026000133</strong>。</li>
          <li>确认供应商具备有效的《中华人民共和国出版物经营许可证》及相关资质扫描件。</li>
          <li>按招标文件要求编制技术标（ISBN/中图法编目、借还信用、态势大屏等）与商务标。</li>
          <li>于 <strong>2026年9月8日 09:30</strong> 前提交电子投标文件，逾期系统自动拒收。</li>
          <li>采购代理机构：四川亿扬招投标代理有限公司；工期：合同签订之日起 60 日历天。</li>
        </ol>
      </section>
    </div>
  </article>
</template>
