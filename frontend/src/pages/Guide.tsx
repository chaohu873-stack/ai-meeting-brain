export default function Guide() {
  return (
    <div className="space-y-8 max-w-3xl fade-in">
      <div>
        <h1 className="text-2xl font-display font-semibold text-ink">使用说明</h1>
        <p className="text-sm text-ink-muted mt-1">了解各功能模块，快速上手</p>
      </div>

      {/* 差异化说明 */}
      <section className="p-5 rounded-lg border-2 border-accent/30 bg-accent-light/50">
        <h2 className="text-base font-semibold text-accent mb-3">
          与普通会议软件有什么不同？
        </h2>
        <p className="text-sm text-ink-secondary leading-relaxed mb-3">
          腾讯会议、飞书等工具专注于「开会过程」——视频通话、屏幕共享、实时字幕。
          而本产品专注于<strong className="text-ink">「会前准备」和「会后跟进」</strong>，
          解决的是会议信息分散、待办遗漏、决策追溯困难等问题。
        </p>
        <div className="space-y-2 text-sm text-ink-secondary">
          <div className="flex gap-2">
            <span className="text-accent font-medium shrink-0">跨会议决策追踪</span>
            <span>—— 同一议题在不同会议中的讨论演变，从提出到定论的完整链路，普通会议软件无此能力</span>
          </div>
          <div className="flex gap-2">
            <span className="text-accent font-medium shrink-0">AI 关联推荐</span>
            <span>—— 自动识别会议之间的主题关联，打开一个会议就能看到相关的历史会议</span>
          </div>
          <div className="flex gap-2">
            <span className="text-accent font-medium shrink-0">风险雷达</span>
            <span>—— 主动发现逾期待办、停滞议题、人员负荷过高等风险信号，而不是等出了问题才知道</span>
          </div>
          <div className="flex gap-2">
            <span className="text-accent font-medium shrink-0">转录 → AI 一键处理</span>
            <span>—— 粘贴或导入会议转录文本，AI 自动生成摘要、提取待办和决策，无需手动整理</span>
          </div>
        </div>
      </section>

      {/* 各板块说明 */}
      <section className="space-y-5">
        <h2 className="text-base font-semibold text-ink border-b border-border pb-2">功能板块</h2>

        <Block
          title="仪表盘"
          desc="打开应用后的首页，一目了然地呈现当前状态。"
          items={[
            '风险雷达：顶部展示逾期待办数量和停滞的决策议题，提醒你及时跟进',
            '今日会议：显示当天的会议安排，点击可直接进入会议详情',
            '最近决策：展示近期各会议中产生的决策，快速了解团队动态',
          ]}
        />

        <Block
          title="会议管理"
          desc="创建和管理所有会议。未开始的会议按时间顺序排在上方，已结束的排在下方。"
          items={[
            '创建会议时填写标题、时间、议程和参会人',
            '进入会议详情后有四个 Tab：转录文本、待办、决策、关联',
            '「转录文本」Tab：粘贴或导入会议录音转录的文本，支持一键 AI 处理（生成摘要 + 提取待办 + 提取决策）',
            '「待办」Tab：查看和管理本次会议产生的待办事项',
            '「决策」Tab：查看本次会议中达成的决策，可追溯决策的前因后果',
            '「关联」Tab：AI 自动推荐的关联会议，帮助回顾相关上下文',
          ]}
        />

        <Block
          title="日历"
          desc="以月历形式查看所有会议的时间分布，直观了解会议密度。"
          items={[
            '点击日历中的会议可直接跳转到会议详情',
            '帮助发现会议过于密集的时段，便于合理安排',
          ]}
        />

        <Block
          title="决策追踪"
          desc="本产品的核心差异功能。按议题聚合所有会议中产生的决策，展示完整的演变时间线。"
          items={[
            '每个议题下按时间列出所有相关决策，标注状态（提出 → 讨论 → 定论 → 修订）',
            '点击决策可跳转到对应的会议详情，查看完整上下文',
            '适合回答「这个事当初是怎么定下来的？」这类问题',
          ]}
        />

        <Block
          title="待办"
          desc="汇总所有会议产生的待办事项，支持按时间或优先级排序。"
          items={[
            '未完成的待办始终排在上方，已完成的自动沉底',
            '页面顶部可切换排序方式：按时间先后 / 按优先级高低',
            '每个待办关联对应的会议，方便追溯来源',
          ]}
        />

        <Block
          title="全局搜索"
          desc="按 ⌘K 打开，跨会议、笔记、待办全文检索。"
          items={[
            '输入关键词即可搜索所有内容',
            '搜索结果按类型分组展示，点击直接跳转',
          ]}
        />

        <Block
          title="设置"
          desc="配置 AI 服务的连接信息。"
          items={[
            '填写 API 地址、密钥和模型名称（默认 DeepSeek V4）',
            '配置正确后，会议详情中的 AI 功能（摘要、待办提取、决策提取）才可使用',
          ]}
        />
      </section>
    </div>
  );
}

function Block({ title, desc, items }: { title: string; desc: string; items: string[] }) {
  return (
    <div className="pl-4 border-l-2 border-border">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <p className="text-sm text-ink-muted mt-0.5 mb-2">{desc}</p>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-sm text-ink-secondary flex gap-2">
            <span className="text-ink-muted shrink-0">·</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
