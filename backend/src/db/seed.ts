import { db } from './index.js';
import { meetings, notes, todos, decisions, meetingRelations } from './schema.js';

export function seedDemoData() {
  const existing = db.select().from(meetings).all();
  if (existing.length > 0) return;

  // Week 1 — 4/28~5/2
  const m1 = db.insert(meetings).values({
    title: '产品规划会：Q3 路线图讨论',
    datetime: '2026-04-28T10:00',
    status: 'finished',
    agenda: '1. Q2 成果回顾\n2. Q3 目标拆解\n3. 用户体系方案初步讨论\n4. 技术选型方向',
    participants: '张明, 李薇, 王浩, 陈思, 赵磊',
  }).returning().get();

  db.insert(notes).values({
    meetingId: m1.id,
    rawContent: `张明：好，那咱们开始吧。呃，先回顾一下 Q2 的情况，王浩你来说说？
王浩：嗯好的。Q2 的话核心交易流程上线了，DAU 涨了……大概 40% 吧，整体还不错。对了还有那个，呃，支付成功率也提到了 98.5%。
张明：不错不错。那 Q3 咱们聊聊方向，我的想法是三件事——用户体系、会员系统、还有国际化。大家有什么补充的吗？
李薇：我觉得用户体系是最紧急的，现在连个像样的账号系统都没有，用户流失率上个月到了 23%，很大一部分原因就是注册体验太差。
张明：嗯对，那咱们先聊用户体系怎么做。我个人倾向于自建，完全自主可控。
李薇：自建太慢了吧？Auth0 两周就能上线，而且他们那个安全能力比我们自己做强多了。每个月 500 美金其实也不算贵。
赵磊：呃，其实还有个折中的方案，就是核心账户自建，然后社交登录走三方 SDK。这样既可控又不用所有东西都自己写。
张明：嗯……三个方案都有道理。这样吧，李薇你出一个对比文档，咱们下周再定。
赵磊：对了对了，前端那块我也想提一下。Vue2 已经停维了嘛，官方不维护了，建议迁到 React。我下周出个技术评估。
张明：行，赵磊你出评估报告。王浩，国际化那块你先调研一下 i18n 框架。
王浩：好的好的，我来调研。
张明：那今天就这些，散会。`,
    aiSummary: '## Q3 路线图讨论摘要\n\n### 关键数据\n| 指标 | 数值 |\n|------|------|\n| Q2 DAU 增长 | +40% |\n| 支付成功率 | 98.5% |\n| 用户流失率（上月） | 23% |\n| Auth0 月费 | $500/月 |\n\n### Q3 三大目标\n1. **用户体系**（最高优先级）——当前无完整账号系统，流失率 23% 部分归因于注册体验差\n2. **会员系统**——待用户体系完成后启动\n3. **国际化准备**——i18n 框架调研\n\n### 待定事项\n- 用户体系方案 3 选 1（自建 / Auth0 / 混合），张明倾向自建，李薇倾向 Auth0，**下周定论**\n- 前端 Vue2→React 迁移需技术评估（赵磊负责）\n\n### 行动项 3 条\n- 李薇：用户体系三方案对比文档（DDL 5/2）\n- 赵磊：Vue2→React 迁移评估报告（DDL 5/5）\n- 王浩：i18n 框架调研（DDL 5/12）',
  }).run();

  db.insert(decisions).values([
    { meetingId: m1.id, content: 'Q3 核心目标确定为：用户体系 + 会员系统 + 国际化准备', topic: 'Q3路线图', status: 'decided' },
    { meetingId: m1.id, content: '提出三个用户体系方案（自建/Auth0/混合），张明倾向自建，李薇倾向 Auth0', topic: '用户账户体系技术方案选型', status: 'proposed' },
    { meetingId: m1.id, content: '前端技术栈考虑从 Vue2 迁移到 React，需要技术评估', topic: '前端框架迁移：Vue2→React', status: 'proposed' },
  ]).run();

  db.insert(todos).values([
    { meetingId: m1.id, content: '整理三个用户体系方案的对比文档', assignee: '李薇', priority: 'high', status: 'done', dueDate: '2026-05-02' },
    { meetingId: m1.id, content: '输出 Vue2→React 迁移技术评估报告', assignee: '赵磊', priority: 'high', status: 'done', dueDate: '2026-05-05' },
    { meetingId: m1.id, content: '调研国际化 i18n 框架', assignee: '王浩', priority: 'medium', status: 'in_progress', dueDate: '2026-05-12' },
  ]).run();

  const m2 = db.insert(meetings).values({
    title: '产品周会 W18',
    datetime: '2026-04-30T14:00',
    status: 'finished',
    agenda: '1. 各模块进展同步\n2. 线上问题复盘\n3. 本周重点',
    participants: '张明, 李薇, 王浩, 陈思',
  }).returning().get();

  db.insert(notes).values({
    meetingId: m2.id,
    rawContent: `张明：各模块先同步一下进展吧。陈思你先来。
陈思：嗯交易模块这边，退款功能周三上线了。然后这周修了 3 个 P1 的 bug，都是线上用户反馈的，现在线上稳定了。
王浩：搜索这边，呃新算法在 AB 测试中，目前看转化率提升了大概 12%，不过样本量还不够大，再跑几天看看。
李薇：用户体系那个三方案的对比文档初稿写完了，还在补一些成本数据，周末前发给大家。
张明：好。对了陈思，周二凌晨那个支付超时是怎么回事啊？严重吗？
陈思：哦那个，第三方支付网关故障，持续了大概 15 分钟吧。影响了……大概 47 笔订单。我已经跟支付方沟通了，加了监控告警，以后他们那边一出问题我们这边马上能收到通知。
张明：47 笔啊……客诉多吗？
陈思：有 8 个用户投诉了，客服都处理了。
张明：行吧，注意盯着。用户体系方案评审咱们定在下周一。李薇你周末前把文档发出来，大家提前看看啊。
李薇：没问题。`,
    aiSummary: '## 周会 W18 摘要\n\n### 关键数据\n| 指标 | 数值 |\n|------|------|\n| 退款功能 | 已上线（周三） |\n| P1 bug 修复 | 3 个 |\n| 搜索新算法转化率提升 | +12%（AB 测试中，样本待扩大） |\n| 支付超时事故时长 | 15 分钟 |\n| 受影响订单 | 47 笔 |\n| 用户投诉 | 8 起（已处理） |\n\n### 各模块进展\n- **交易模块**：退款上线，3 个 P1 bug 已修复，线上稳定\n- **搜索模块**：新算法 AB 测试 +12%，需继续观察\n- **用户体系**：三方案对比文档初稿完成，周末前发出\n\n### 线上事故\n- 周二凌晨支付网关故障 15 分钟，47 笔订单受影响，8 起客诉。已加监控告警。\n\n### 下周重点\n- 周一：用户体系方案评审会',
  }).run();

  // Week 2 — 5/5~5/9
  const m3 = db.insert(meetings).values({
    title: '用户体系方案评审会',
    datetime: '2026-05-05T10:00',
    status: 'finished',
    agenda: '1. 三方案技术对比\n2. 成本与时间评估\n3. 方案定论',
    participants: '张明, 李薇, 王浩, 陈思, 赵磊, 周总',
  }).returning().get();

  db.insert(notes).values({
    meetingId: m3.id,
    rawContent: `李薇：那我先过一下三个方案的对比哈。方案 A，完全自建，开发周期大概 8 周，好处是完全可控，但是呢人力成本高，我算了一下大概要 3 个全职开发。方案 B 用 Auth0，两周就能上线，月费 500 美金起步，不过数据是存在海外的，AWS 美西区。方案 C 是混合方案，核心自建加社交登录走三方 SDK，大概 4 周，需要 2 个开发。
周总：等一下等一下，方案 B 数据在海外这个事，我们有没有合规风险？
李薇：有的，如果后面要过等保三级或者做数据出境安全评估，会比较麻烦，审批周期可能要 3 到 6 个月。
周总：那方案 B 直接排除吧，我们下半年是要过等保的，这个不能有风险。
赵磊：嗯我补充一下技术角度啊，自建核心账户其实不难，JWT 那套东西我们之前在其他项目做过。我推荐方案 C，核心自己做，社交登录那块接微信和 Apple 的 SDK 就行了。
张明：我也倾向方案 C。大家还有什么意见吗？
王浩：我同意。
陈思：没意见，方案 C 吧。
张明：好那就定了，方案 C。排期的话，5 月 12 号开始开发，争取 6 月 9 号之前完成第一期，包括注册、登录和个人中心，一共 28 天。
赵磊：没问题，我先出一个详细的技术方案文档。`,
    aiSummary: '## 用户体系方案评审摘要\n\n### 三方案对比\n| 方案 | 周期 | 人力 | 月费 | 数据合规 |\n|------|------|------|------|----------|\n| A-完全自建 | 8 周 | 3 人 | 无 | 合规 |\n| B-Auth0 | 2 周 | 0.5 人 | $500+/月 | 数据在海外（AWS 美西），不合规 |\n| C-混合方案 | 4 周 | 2 人 | 无 | 合规 |\n\n### 最终决策\n**采用方案 C（混合方案）**\n- 核心账户体系自建（JWT）\n- 社交登录接三方 SDK（微信 + Apple）\n- 否决原因：方案 B 有数据出境合规风险，下半年要过等保三级\n\n### 排期\n- 开始日期：5/12\n- 一期交付：6/9（28 天）\n- 一期范围：注册、登录、个人中心\n\n### 行动项 3 条\n- 赵磊：输出详细技术方案文档（DDL 5/9）\n- 陈思：用户中心 UI 原型（DDL 5/12）\n- 李薇：确认微信开放平台审核流程（DDL 5/9）',
  }).run();

  db.insert(decisions).values([
    { meetingId: m3.id, content: '采用方案C（混合方案）：核心账户体系自建，社交登录接三方 SDK', topic: '用户账户体系技术方案选型', status: 'decided', relatedDecisionId: 2 },
    { meetingId: m3.id, content: '排期确定：5/12 开始开发，6/9 前完成一期', topic: '用户账户体系技术方案选型', status: 'decided' },
  ]).run();

  db.insert(todos).values([
    { meetingId: m3.id, content: '输出用户体系详细技术方案文档', assignee: '赵磊', priority: 'high', status: 'done', dueDate: '2026-05-09' },
    { meetingId: m3.id, content: '设计用户中心 UI 原型', assignee: '陈思', priority: 'high', status: 'in_progress', dueDate: '2026-05-12' },
    { meetingId: m3.id, content: '确认微信开放平台应用审核流程', assignee: '李薇', priority: 'medium', status: 'pending', dueDate: '2026-05-09' },
  ]).run();

  db.insert(meetingRelations).values([
    { meetingId: m3.id, relatedMeetingId: m1.id, relationType: 'follow_up', confidence: 95 },
  ]).run();

  const m4 = db.insert(meetings).values({
    title: '技术选型评审：前端框架迁移',
    datetime: '2026-05-06T15:00',
    status: 'finished',
    agenda: '1. Vue2→React 迁移可行性分析\n2. 迁移策略讨论\n3. 时间线规划',
    participants: '赵磊, 王浩, 张明, 刘洋',
  }).returning().get();

  db.insert(notes).values({
    meetingId: m4.id,
    rawContent: `赵磊：呃我说一下迁移评估的结论啊。现在 Vue2 项目一共 12 万行代码，23 个页面模块，3 个那个……3 个公共组件库。一次性迁移风险太大了，我建议渐进式来。
张明：渐进式具体怎么做？
赵磊：用微前端方案，qiankun 这个框架，就是蚂蚁那个，新模块用 React 写，旧模块逐步迁移。用户体系正好是新开发的嘛，可以作为第一个 React 模块。Q3 目标是完成 3 到 4 个核心模块的迁移。
刘洋：等一下等一下，我想问个问题。为什么一定是 React 啊？Vue3 行不行？从 Vue2 迁到 Vue3 成本应该更低吧，API 兼容性也好很多。
赵磊：Vue3 确实迁移成本更低，但是 React 生态更大，npm 下载量是 Vue 的 5 倍多，招人也更容易……
刘洋：但我们团队现在 6 个前端都是 Vue 背景啊，学 React 也有成本的，至少要 2 到 3 周的学习期。
张明：行了行了，这个争议先放一放。赵磊你补一份 Vue3 和 React 的对比分析，量化一下迁移成本和长期收益，下次再讨论。
赵磊：行，我下周出对比文档。
张明：刘洋，你先调研一下 qiankun 的接入方案，不管最后选哪个框架，微前端这个思路应该是确定的。
刘洋：好的。`,
    aiSummary: '## 前端框架迁移评审摘要\n\n### 现状评估\n| 指标 | 数值 |\n|------|------|\n| Vue2 项目代码量 | 12 万行 |\n| 页面模块数 | 23 个 |\n| 公共组件库 | 3 个 |\n| 前端团队规模 | 6 人（全部 Vue 背景） |\n| React 学习成本 | 约 2-3 周/人 |\n| React npm 下载量对比 Vue | 5 倍+ |\n\n### 初步共识\n- **迁移策略**：微前端（qiankun）渐进式迁移，一次性迁移风险过大\n- **首个迁移模块**：用户体系（新模块，无历史包袱）\n- **Q3 目标**：完成 3-4 个核心模块迁移\n\n### 未达共识\n- **React vs Vue3**：赵磊主张 React（生态大、招人容易），刘洋主张 Vue3（迁移成本低、团队熟悉）\n- 需补充量化对比后再议\n\n### 行动项 2 条\n- 赵磊：Vue3 vs React 量化对比文档（DDL 5/12）\n- 刘洋：qiankun 微前端接入方案调研（DDL 5/14）',
  }).run();

  db.insert(decisions).values([
    { meetingId: m4.id, content: '采用微前端方案（qiankun）进行渐进式迁移', topic: '前端框架迁移：Vue2→React', status: 'discussed', relatedDecisionId: 3 },
    { meetingId: m4.id, content: 'React vs Vue3 未达共识，需要补充对比分析', topic: '前端框架迁移：Vue2→React', status: 'discussed' },
  ]).run();

  db.insert(todos).values([
    { meetingId: m4.id, content: '补充 Vue3 vs React 技术对比文档', assignee: '赵磊', priority: 'high', status: 'pending', dueDate: '2026-05-12' },
    { meetingId: m4.id, content: '调研 qiankun 微前端接入方案', assignee: '刘洋', priority: 'medium', status: 'pending', dueDate: '2026-05-14' },
  ]).run();

  db.insert(meetingRelations).values([
    { meetingId: m4.id, relatedMeetingId: m1.id, relationType: 'follow_up', confidence: 85 },
  ]).run();

  const m5 = db.insert(meetings).values({
    title: '产品周会 W19',
    datetime: '2026-05-07T14:00',
    status: 'finished',
    agenda: '1. 各模块进展\n2. 用户体系方案落地跟进\n3. 搜索优化结果',
    participants: '张明, 李薇, 王浩, 陈思',
  }).returning().get();

  db.insert(notes).values({
    meetingId: m5.id,
    rawContent: `张明：快速过一下各模块进展吧。赵磊先说。
赵磊：用户体系方案 C 已经定了嘛，技术方案文档上周也交了，大家应该都看了吧。
张明：嗯看了，没问题。搜索那边呢？
王浩：AB 测试结果正式出了，转化率最终是提升 15%，比上周报的 12% 还涨了点，我觉得效果已经验证了。我建议直接全量上线。
张明：15% 确定了？样本量够了？
王浩：够了够了，跑了 12 天，覆盖了 8 万多用户。
张明：行，同意全量推。国际化呢？
王浩：呃……i18n 框架调研还在进行中，最近被搜索那边的事挤占了，再给我一周吧。
张明：王浩你这个拖了有两周了啊，注意一下优先级。李薇，微信那块怎么样？
李薇：微信开放平台的审核流程比我预期的复杂很多，要提交营业执照啊、软著啊各种资质材料，可能会影响排期。
张明：影响多大？
李薇：最坏情况延迟一到两周吧。主要是审核那边我们催不了。
张明：那你尽快把材料提交上去，能多快多快。另外前端选型 React 还是 Vue3 这个事还没定呢，赵磊你对比文档出了吗？
赵磊：还在写……这周出，这周一定出。
张明：好，下周必须收敛掉这个事。下周重点就是启动用户体系开发。`,
    aiSummary: '## 周会 W19 摘要\n\n### 关键数据\n| 指标 | 数值 |\n|------|------|\n| 搜索新算法转化率提升 | +15%（AB 测试最终结果，上周 +12%） |\n| AB 测试覆盖用户 | 8 万+ |\n| AB 测试周期 | 12 天 |\n| 微信审核可能延迟 | 1-2 周 |\n| 国际化调研已延期 | 2 周 |\n\n### 模块进展\n- **搜索算法**：AB 测试验证 +15%，**决定全量上线**\n- **用户体系**：方案 C 已定，技术方案文档已交付\n- **微信社交登录**：审核材料复杂（营业执照、软著等），最坏延迟 1-2 周\n- **国际化 i18n**：调研延期 2 周，被搜索工作挤占\n- **前端选型**：React vs Vue3 对比文档未出，本周必须完成\n\n### 风险项 2 条\n1. 微信开放平台审核可能影响用户体系一期排期\n2. 前端框架选型拖延，影响后续开发启动\n\n### 下周重点\n- 启动用户体系开发\n- 收敛前端选型决策',
  }).run();

  // Week 3 — 5/12~5/16 (current week)
  const m6 = db.insert(meetings).values({
    title: '用户体系开发启动会',
    datetime: '2026-05-12T10:00',
    status: 'finished',
    agenda: '1. 技术方案 review\n2. 任务拆分和排期\n3. 接口定义',
    participants: '赵磊, 王浩, 陈思, 刘洋, 李薇',
  }).returning().get();

  db.insert(notes).values({
    meetingId: m6.id,
    rawContent: `赵磊：技术方案大家上周都看过了吧？有什么问题吗？
王浩：我看了，整体没问题。权限那块的 RBAC 设计我有几个小建议，等会儿线下跟你聊。
赵磊：行。那技术方案就算通过了啊。下面聊任务拆分。后端这边我负责用户服务，王浩负责权限系统。
刘洋：前端呢？
赵磊：注册和登录页你来，个人中心给陈思。对了，前端框架的事，我跟张明最终确认了，用 React。Vue3 的方案先搁置。用户体系模块就作为微前端的第一个 React 模块。
刘洋：啊……好吧，那我得抓紧熟悉 React 了。之前一直写 Vue，估计要适应一下。
李薇：社交登录微信 SDK 接入还是我来吧。微信那边审核材料我上周已经提交了，在等反馈。
赵磊：嗯好。接口文档我今天下午出 v1 版本，大概有 15 个接口，周三之前各端对齐，有问题尽早提啊。
陈思：那个个人中心的 UI 原型我还没做完，大概还要两天，完了我直接开始开发。
赵磊：没事，你先做完原型再开发。对了大家注意一期的 deadline 是 6 月 9 号，一共就 28 天，时间不多。`,
    aiSummary: '## 用户体系开发启动会摘要\n\n### 关键节点\n| 里程碑 | 日期 |\n|--------|------|\n| 开发启动 | 5/12 |\n| 接口文档 v1 | 5/12 下午 |\n| 各端接口对齐 | 5/14（周三）前 |\n| 一期交付 | 6/9（共 28 天） |\n\n### 技术方案\n- 评审通过，无重大异议\n- 前端确定使用 **React**，Vue3 方案搁置\n- 用户体系作为微前端第一个 React 模块\n\n### 任务分工（5 人）\n| 角色 | 负责人 | 任务 |\n|------|--------|------|\n| 后端-用户服务 | 赵磊 | 约 15 个接口 |\n| 后端-权限系统 | 王浩 | RBAC 权限模型 |\n| 前端-注册/登录 | 刘洋 | 需学习 React（Vue 背景） |\n| 前端-个人中心 | 陈思 | UI 原型还需 2 天 |\n| 社交登录 | 李薇 | 微信 SDK 接入，审核材料已提交 |\n\n### 风险项\n- 刘洋 React 学习曲线可能影响前端进度\n- 微信开放平台审核进度不可控',
  }).run();

  db.insert(decisions).values([
    { meetingId: m6.id, content: '前端确定用 React 开发用户体系模块，Vue3 方案搁置', topic: '前端框架迁移：Vue2→React', status: 'decided', relatedDecisionId: 7 },
    { meetingId: m6.id, content: '用户体系开发正式启动，6/9 前完成一期', topic: '用户账户体系技术方案选型', status: 'decided' },
  ]).run();

  db.insert(todos).values([
    { meetingId: m6.id, content: '输出用户服务接口文档 v1', assignee: '赵磊', priority: 'high', status: 'done', dueDate: '2026-05-12' },
    { meetingId: m6.id, content: '完成注册/登录页面开发', assignee: '刘洋', priority: 'high', status: 'in_progress', dueDate: '2026-05-23' },
    { meetingId: m6.id, content: '完成个人中心页面开发', assignee: '陈思', priority: 'high', status: 'pending', dueDate: '2026-05-26' },
    { meetingId: m6.id, content: '完成微信 SDK 接入和测试', assignee: '李薇', priority: 'high', status: 'pending', dueDate: '2026-05-30' },
  ]).run();

  db.insert(meetingRelations).values([
    { meetingId: m6.id, relatedMeetingId: m3.id, relationType: 'follow_up', confidence: 95 },
    { meetingId: m6.id, relatedMeetingId: m4.id, relationType: 'same_topic', confidence: 80 },
  ]).run();

  const m7 = db.insert(meetings).values({
    title: '产品周会 W20',
    datetime: '2026-05-14T14:00',
    status: 'finished',
    agenda: '1. 用户体系开发进展\n2. 会员系统需求讨论\n3. 国际化进展',
    participants: '张明, 李薇, 王浩, 陈思',
  }).returning().get();

  db.insert(notes).values({
    meetingId: m7.id,
    rawContent: `张明：用户体系先说一下进展。
赵磊：后端框架搭建完成了，接口文档 15 个接口已经跟各端对齐过了，目前没啥问题，进度正常。
刘洋：前端注册页在开发中，React 上手还行吧，比我预期的顺利一些。进度正常。
张明：好。接下来聊个新话题——会员系统。我知道大家可能都有一些想法啊，但我觉得不能拍脑袋定方案，得先做用户调研。
李薇：调研具体怎么做啊？做问卷还是访谈？
张明：先发问卷吧，200 份左右，了解一下用户对会员的付费意愿和期望的权益。现在我们 DAU 已经有……多少来着？
王浩：大概 3500 左右。
张明：3500，那 200 份问卷应该能收上来。李薇你来设计问卷，下周发出去。
李薇：好的，我来设计。大概一周能回收差不多吧。
张明：嗯，会员等级和定价的事等调研结果出来再讨论。王浩，国际化那块呢？
王浩：框架调研做完了，我推荐 i18next，GitHub 上 7000 多 star，文档全、社区大。但是……还没开始接入。
张明：王浩这个事已经拖了三周了啊，每周都在说还没开始。本月内你至少要把框架接入的 demo 做出来，行不行？
王浩：行行行，我尽快排。
张明：不是"尽快"，是本月内。5 月 30 号之前我要看到 demo。`,
    aiSummary: '## 周会 W20 摘要\n\n### 关键数据\n| 指标 | 数值 |\n|------|------|\n| 用户体系接口数 | 15 个（已对齐） |\n| 当前 DAU | ~3,500 |\n| 会员调研问卷数量 | 200 份 |\n| i18next GitHub Stars | 7,000+ |\n| 国际化调研已延期 | 3 周 |\n| i18n demo DDL | 5/30 |\n\n### 各模块进展\n- **用户体系**：后端框架搭建完成，前端注册页开发中，整体按计划推进\n- **会员系统**：新议题，需先做 200 份用户问卷调研（付费意愿 + 权益期望），不急于定方案\n- **国际化**：框架调研完成，推荐 i18next，但接入工作已延期 3 周\n\n### 决策\n- 会员系统方案必须数据驱动，先调研再定方案\n- i18n demo DDL 锁死 5/30，不允许再延期\n\n### 风险项\n- 国际化 i18n 工作持续延期（已 3 周），需重点关注\n\n### 行动项 2 条\n- 李薇：设计会员调研问卷，下周发出（DDL 5/19）\n- 王浩：i18next 框架接入 demo（DDL 5/30）',
  }).run();

  db.insert(decisions).values([
    { meetingId: m7.id, content: '会员系统需要先做 200 份用户问卷调研，再定方案', topic: '会员等级与定价策略', status: 'proposed' },
    { meetingId: m7.id, content: '国际化选用 i18next 框架，但接入 demo 被延期', topic: '国际化 i18n 框架选型与接入', status: 'discussed' },
  ]).run();

  db.insert(todos).values([
    { meetingId: m7.id, content: '设计会员系统用户调研问卷', assignee: '李薇', priority: 'medium', status: 'pending', dueDate: '2026-05-19' },
    { meetingId: m7.id, content: '完成 i18next 框架接入 demo', assignee: '王浩', priority: 'medium', status: 'pending', dueDate: '2026-05-30' },
  ]).run();

  // Today's meetings
  const m8 = db.insert(meetings).values({
    title: '用户体系开发进度同步',
    datetime: '2026-05-16T10:00',
    status: 'upcoming',
    agenda: '1. 各端开发进度\n2. 接口联调计划\n3. 阻塞问题',
    participants: '赵磊, 王浩, 陈思, 刘洋',
  }).returning().get();

  db.insert(meetingRelations).values([
    { meetingId: m8.id, relatedMeetingId: m6.id, relationType: 'follow_up', confidence: 95 },
  ]).run();

  const m9 = db.insert(meetings).values({
    title: '产品周会 W21',
    datetime: '2026-05-16T14:00',
    status: 'upcoming',
    agenda: '1. 各模块本周进展\n2. 会员调研问卷 review\n3. Q3 里程碑 check',
    participants: '张明, 李薇, 王浩, 陈思, 赵磊',
  }).returning().get();

  // Next week
  db.insert(meetings).values({
    title: '会员系统需求评审',
    datetime: '2026-05-20T10:00',
    status: 'upcoming',
    agenda: '1. 调研结果分析\n2. 会员等级方案\n3. 定价策略',
    participants: '张明, 李薇, 陈思',
  }).returning().get();

  console.log('Demo data seeded: 10 meetings with cross-references');
}
