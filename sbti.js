/* =============================================
   SBTI 人格测试  |  sbti.js
   ============================================= */

'use strict';

/* ──────────────────────────────
   全局状态
────────────────────────────── */
let G = {
  current: 0,        // 当前常规题索引
  answers: [],       // 常规题答案数组
  drinkGate: false,  // 是否选了「饮酒」
  drinkTrigger: false, // 是否触发酒鬼路线
  specialStep: 0,    // 特殊题步骤（0=Q1, 1=Q2）
};

/* ──────────────────────────────
   维度 & 模型定义
────────────────────────────── */
const DIMS = ['S1','S2','S3','E1','E2','E3','A1','A2','A3','Ac1','Ac2','Ac3','So1','So2','So3'];

const MODELS = [
  { key: 'S',  name: '自我模型',   dims: ['S1','S2','S3'] },
  { key: 'E',  name: '情感模型',   dims: ['E1','E2','E3'] },
  { key: 'A',  name: '态度模型',   dims: ['A1','A2','A3'] },
  { key: 'Ac', name: '行动驱力',   dims: ['Ac1','Ac2','Ac3'] },
  { key: 'So', name: '社交模型',   dims: ['So1','So2','So3'] },
];

/* ──────────────────────────────
   常规题（30 题）
────────────────────────────── */
const QUESTIONS = [
  // ── S1 自尊自信 ──
  { dim: 'S1', text: '一段长篇"屌丝自述"独白...（下面选择你的反应）', options: ['我哭了', '这是什么', '这不是我'], reverse: false },
  { dim: 'S1', text: '"我不够好，周围的人都比我优秀"', options: ['确实', '有时', '不是'], reverse: false },

  // ── S2 自我清晰度 ──
  { dim: 'S2', text: '"我很清楚真正的自己是什么样"', options: ['不认同', '中立', '认同'], reverse: false },
  { dim: 'S2', text: '"我内心有真正追求的东西"', options: ['不认同', '中立', '认同'], reverse: false },

  // ── S3 核心价值 ──
  { dim: 'S3', text: '"我一定要不断往上爬"', options: ['不认同', '中立', '认同'], reverse: false },
  { dim: 'S3', text: '"外人评价对我无所吊谓"', options: ['不认同', '中立', '认同'], reverse: false },

  // ── E1 依恋安全感 ──
  { dim: 'E1', text: '对象5小时没回消息，说拉肚子', options: ['怀疑', '摇摆', '信任'], reverse: false },
  { dim: 'E1', text: '"我常担心被对方抛弃"', options: ['是', '偶尔', '不是'], reverse: false },

  // ── E2 情感投入度 ──
  { dim: 'E2', text: '"我对每份感情都认真"', options: ['并没有', '也许', '是的'], reverse: false },
  { dim: 'E2', text: '面对极优秀恋爱对象', options: ['不深陷', '介于之间', '恋爱脑'], reverse: false },

  // ── E3 边界与依赖 ──
  { dim: 'E3', text: '恋爱后对象很黏人', options: ['很爽', '无所谓', '保留独立空间'], reverse: false },
  { dim: 'E3', text: '"我很重视个人空间"', options: ['喜欢依赖', '看情况', '是的'], reverse: false },

  // ── A1 世界观倾向 ──
  { dim: 'A1', text: '"大多数人是善良的"', options: ['邪恶更多', '也许', '好人更多'], reverse: false },
  { dim: 'A1', text: '小女孩给你棒棒糖', options: ['好可爱', '懵', '新型诈骗'], reverse: true },

  // ── A2 规则与灵活度 ──
  { dim: 'A2', text: '考试前晚自习 vs 约人打游戏', options: ['翘了', '请假', '去上课'], reverse: false },
  { dim: 'A2', text: '"我喜欢打破常规"', options: ['认同', '中立', '不认同'], reverse: false },

  // ── A3 人生意义感 ──
  { dim: 'A3', text: '"我做事通常有目标"', options: ['不认同', '中立', '认同'], reverse: false },
  { dim: 'A3', text: '关于人生无意义的虚无主义观点', options: ['是这样', '也许', '胡扯'], reverse: false },

  // ── Ac1 动机导向 ──
  { dim: 'Ac1', text: '"做事为了成果而非避免麻烦"', options: ['不认同', '中立', '认同'], reverse: false },
  { dim: 'Ac1', text: '便秘30分钟场景', options: ['再坐着等', '拍屁股', '用开塞露'], reverse: false },

  // ── Ac2 决策风格 ──
  { dim: 'Ac2', text: '"做决定比较果断"', options: ['不认同', '中立', '认同'], reverse: false },
  { dim: 'Ac2', text: '"此题没有题目，请盲选"', options: ['反复思考选A', '选B', '不会就选C'], reverse: false },

  // ── Ac3 执行模式 ──
  { dim: 'Ac3', text: '别人说你执行力强', options: ['被逼的', '有时', '事情本该被推进'], reverse: false },
  { dim: 'Ac3', text: '"我做事常有计划"', options: ['计划不如变化', '有时', '讨厌被打破'], reverse: false },

  // ── So1 社交主动性 ──
  { dim: 'So1', text: '被网友邀请线下见面', options: ['忐忑', '无所谓', '热情打扮'], reverse: false },
  { dim: 'So1', text: '朋友带朋友来玩', options: ['有距离感', '看对方', '热情聊天'], reverse: false },

  // ── So2 人际边界感 ──
  { dim: 'So2', text: '"我就是一个电子围栏，靠近自动报警"', options: ['不认同', '中立', '认同'], reverse: true },
  { dim: 'So2', text: '"我渴望和信任的人关系密切"', options: ['认同', '中立', '不认同'], reverse: true },

  // ── So3 表达与真实度 ──
  { dim: 'So3', text: '没说出负面看法的原因', options: ['较少这种情况', '碍于情面', '不想暴露阴暗面'], reverse: false },
  { dim: 'So3', text: '"在不同人面前表现不一样"', options: ['不认同', '中立', '认同'], reverse: false },
];

/* ──────────────────────────────
   特殊题
────────────────────────────── */
const SPECIAL_QUESTIONS = [
  { text: '您平时有什么爱好？', options: ['吃喝拉撒', '艺术爱好', '饮酒', '健身'] },
  { text: '您对饮酒的态度是？', options: ['小酌怡情', '白酒灌保温杯当水喝'] },
];

/* ──────────────────────────────
   26 种人格类型
   ideal 向量维度顺序：S1 S2 S3 E1 E2 E3 A1 A2 A3 Ac1 Ac2 Ac3 So1 So2 So3
────────────────────────────── */
const PERSONALITIES = [
  {
    code: 'CTRL', name: '拿捏者',
    tagline: '怎么样，被我拿捏了吧？',
    desc: '你是行走的任务管理器，人形自走重启键。别人的混乱在你手里三秒理清，你天生就知道方向盘应该在谁手上——当然是你。你不是控制狂，你只是比所有人都更知道该怎么办。朋友们嘴上说"你好烦"，身体却很诚实地把选择权交给你。',
    ideal: [2, 2, 1, 1, 0, 1, 0, 0, 2, 2, 2, 2, 1, 1, 1],
  },
  {
    code: 'ATM-er', name: '送钱者',
    tagline: '你以为我很有钱吗？',
    desc: '你可能永远在"支付"——支付时间、支付精力、支付耐心。你像一部老旧但坚固的ATM机，插进去的是别人的焦虑和麻烦，吐出来的是"没事，有我"的安心保证。你的付出感比银行余额可靠得多，唯一的问题是——你忘了给自己留点零钱。',
    ideal: [0, 0, -1, 0, 2, -2, 2, 1, 1, 1, 0, 1, 2, -2, 0],
  },
  {
    code: 'Dior-s', name: '屌丝',
    tagline: 'Diogenes\' Original Realist — sage',
    desc: '恭喜你，你是犬儒主义哲学家第欧根尼的精神传人。你住在世俗的木桶里，对浮华的一切翻白眼。不是你不行，是你根本不想卷。当整个世界在拼命往上爬的时候，你选择了躺平——但你躺得有哲学深度。',
    ideal: [-2, -1, -2, -1, -1, 0, -1, -1, -1, -1, -1, -1, -1, 0, -1],
  },
  {
    code: 'BOSS', name: '领导者',
    tagline: '方向盘给我，我来开。',
    desc: '你是人形气场发生器。走进房间不需要自我介绍，空气会替你通知所有人。你的自信不是装的，你的计划不是吹的，你的执行力让拖延症患者闻风丧胆。唯一的副作用：你偶尔忘记不是所有人都想被领导。',
    ideal: [2, 2, 2, 1, 0, 2, 0, 1, 2, 2, 2, 2, 2, 1, 1],
  },
  {
    code: 'THAN-K', name: '感恩者',
    tagline: '我感谢苍天！',
    desc: '你是正能量发射塔，全天候无死角广播"谢谢"。感恩清单比购物车还长。你相信大多数人是善良的，你对感情认真到让旁人心疼。生活虐你千百遍，你待生活如初恋——不是傻，是真的觉得世界值得。',
    ideal: [1, 1, 0, 2, 2, 0, 2, 1, 2, 1, 1, 1, 2, -1, 0],
  },
  {
    code: 'OH-NO', name: '哦不人',
    tagline: '哦不！',
    desc: '你看到杯子在桌沿就预见了世界末日。你的风险预判能力可以入职保险公司，但你的焦虑值也足以让自己买十份保险。规矩是你的安全毯，计划是你的镇定剂。但说真的，如果没有你这种人，团队早翻车了。',
    ideal: [-1, 1, 0, -2, 1, 0, -2, 2, 1, -1, -1, 1, 0, 1, 0],
  },
  {
    code: 'GOGO', name: '行者',
    tagline: 'gogogo~出发咯',
    desc: '在你的字典里只有两种状态："已完成"和"即将被我完成"。你是行动派中的行动派，想到就干，干完再说。别人还在做SWOT分析的时候，你已经把事情搞定了。你的人生信条：先开枪，再瞄准。',
    ideal: [1, 1, 1, 1, 0, 1, 1, -1, 1, 2, 2, 1, 2, 0, 0],
  },
  {
    code: 'SEXY', name: '尤物',
    tagline: '您就是天生的尤物！',
    desc: '你走进房间，照明自动调暗，BGM自动响起。你的自信和魅力不是修炼出来的，是出厂设置。你在不同场合切换人设比切台灯还流畅，但这不是虚伪，是你确实有那么多面。唯一的烦恼：你自己也不确定哪个才是"真正的"你。',
    ideal: [2, 2, 1, 2, 1, 1, 1, 0, 1, 1, 1, 0, 2, 0, 2],
  },
  {
    code: 'LOVE-R', name: '多情者',
    tagline: '爱意太满，现实显得有点贫瘠。',
    desc: '你是最后的吟游诗人，在一个表白靠表情包的时代认真谈爱。你的感情投入度让银行理财经理自愧不如，但回报率就不好说了。你渴望灵魂级别的连接，可惜这个世界大多数人只想连WiFi。',
    ideal: [0, 1, 0, -1, 2, -2, 1, 0, 0, 0, -1, 0, 1, -2, 1],
  },
  {
    code: 'MUM', name: '妈妈',
    tagline: '或许...我可以叫你妈妈吗？',
    desc: '你的共情力超标到可以感受到隔壁桌陌生人的难过。你是朋友圈的免费心理咨询师、24小时情绪急救热线。你治愈别人的能力满分，对自己却永远打折。大家都叫你"妈"，但谁来当你的妈妈呢？',
    ideal: [1, 1, -1, 1, 2, -1, 2, 1, 1, 1, 1, 1, 2, -2, 0],
  },
  {
    code: 'FAKE', name: '伪人',
    tagline: '已经，没有人类了。',
    desc: '你切换面具比切换输入法还快。不是因为虚伪，是因为你真的不知道"真实的自己"长什么样。你在每个社交场合都能完美融入，像水一样填满任何容器的形状。这到底是超能力还是悲剧？可能两者都是。',
    ideal: [1, -2, 0, 0, 0, 1, -1, 0, 0, 0, 1, 0, 1, 1, 2],
  },
  {
    code: 'OJBK', name: '无所谓人',
    tagline: '我说随便，是真的随便。',
    desc: '你拥有统治哲学级别的淡然。不是冷漠，是真的想通了——或者说，从来不需要想。别人为选择焦虑的时候，你已经用丢硬币解决了所有人生难题。你的存在本身就是对这个焦虑时代最有力的反驳。',
    ideal: [0, 0, 0, 0, 0, 0, 0, 0, -1, -1, 0, -1, 0, 0, 0],
  },
  {
    code: 'MALO', name: '吗喽',
    tagline: '人生是个副本，而我只是一只吗喽。',
    desc: '你的灵魂停留在树上荡秋千的时代。目标、意义、价值这些大词在你听来都是噪音。你不是没能力，是觉得这些都不重要。你像一只在城市丛林中迷路的猴子，偶尔困惑为什么其他猴子都在拼命搬砖。',
    ideal: [-1, -1, -2, 0, 0, 0, 0, -1, -2, -2, -1, -1, 0, 0, 0],
  },
  {
    code: 'JOKE-R', name: '小丑',
    tagline: '原来我们都是小丑。',
    desc: '你是气氛组组长，用最大的笑声盖住最深的心碎。你在人群中永远是最活跃的那个，但回到家卸下面具，沉默得像另一个人。你的社交能力一流，但没人知道哪个版本才是真实的你——包括你自己。',
    ideal: [0, -1, 0, -1, 1, 0, 0, -1, -1, 0, 0, 0, 2, 0, 2],
  },
  {
    code: 'WOC!', name: '握草人',
    tagline: '卧槽，我怎么是这个人格？',
    desc: '你表面系统不断发出"我操"的惊叹，后台却在冷静分析利弊。你是那种看到车祸现场先喊"卧槽"再冷静报警的人。你的情绪表达很夸张，但决策其实非常理性。大家都以为你是暴躁老哥，其实你比谁都清醒。',
    ideal: [1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 2, 1, 1, 1, 0],
  },
  {
    code: 'THIN-K', name: '思考者',
    tagline: '已深度思考100s...',
    desc: '你的大脑长期处于高速运转状态，CPU占用率从未低于80%。你审判一切信息，反复推敲每个决定——然后在deadline前一秒做出选择。你不是犹豫不决，你是在追求最优解。遗憾的是，人生大多数问题都没有最优解。',
    ideal: [1, 2, 1, 0, 0, 2, 0, 0, 2, 0, -2, 2, -1, 2, 0],
  },
  {
    code: 'SHIT', name: '愤世者',
    tagline: '这个世界，构石一坨。',
    desc: '你嘴上骂着"都是屎"，手上却默默打开Excel修复别人留下的烂摊子。你看穿了世界的虚伪，但你不逃避，你用行动证明就算世界是一坨屎，你也能在上面种出花。你的毒舌是盔甲，你的能力是武器。',
    ideal: [1, 2, 1, -1, 0, 2, -2, -1, 1, 1, 1, 2, 0, 2, 0],
  },
  {
    code: 'ZZZZ', name: '装死者',
    tagline: '我没死，我只是在睡觉。',
    desc: '你是截止日期前29分钟交出及格答卷的奇才。你不是不行，是不到最后一秒不想动。你的能量守恒定律：平时存储，关键时刻爆发。别人觉得你在摆烂，你只是在"战略性休眠"。',
    ideal: [0, 0, 0, 0, 0, 1, 0, -2, -1, -1, -1, -2, -1, 1, 0],
  },
  {
    code: 'POOR', name: '贫困者',
    tagline: '我穷，但我很专。',
    desc: '不是说你真的穷（也许是），而是你把所有精力压成了一束激光。不重要的事一律降噪，重要的事全力以赴。你是极简主义者，不是因为时尚，是因为你真的觉得多余的东西都是负担。精力有限，所以每一分都用在刀刃上。',
    ideal: [0, 1, 2, 0, 0, 1, 0, 0, 2, 1, 1, 2, -1, 1, 0],
  },
  {
    code: 'MONK', name: '僧人',
    tagline: '没有那种世俗的欲望。',
    desc: '你的个人空间是须弥山，神圣不可侵犯。你对自己有极其清晰的认知，对感情保持理性距离，对社交保持佛系态度。你不是冷血，你只是已经修炼到了"独处即天堂"的境界。朋友不需要多，有三五知己足矣。',
    ideal: [0, 2, 2, 1, -1, 2, 1, 1, 1, 0, 0, 0, -2, 2, -1],
  },
  {
    code: 'IMSB', name: '傻者',
    tagline: '认真的么？我真的是傻逼么？',
    desc: '你的内心戏比漫威宇宙所有电影加起来都长。你永远觉得自己不够好，永远在自我怀疑的漩涡里打转。但说真的，能这么深刻地反思自己的人，绝对不傻——真正的傻逼从来不会怀疑自己是傻逼。',
    ideal: [-2, -2, -1, -1, 1, -1, 0, 0, -1, -1, -1, -1, 0, -1, 1],
  },
  {
    code: 'SOLO', name: '孤儿',
    tagline: '我哭了，我怎么会是孤儿？',
    desc: '你满身的尖刺不是用来攻击的，是说不出口的恐惧变成的壳。你渴望连接但害怕被伤害，所以选择了用距离感保护自己。你的边界感极强，社交圈极小，但一旦有人真正走进你的世界，你给出的信任比任何人都沉重。',
    ideal: [-1, 0, 0, -2, 1, 1, -1, 0, 0, 0, 0, 0, -2, 2, -1],
  },
  {
    code: 'FUCK', name: '草者',
    tagline: '操！这是什么人格？',
    desc: '你是荒野上最后那一声狼嚎。你叛逆、暴躁、看什么都不爽，但你不是没脑子的莽夫——你的果断决策力让选择困难症患者羡慕到哭。你的愤怒是有方向的，你的"操"字里包含着对这个不完美世界的不甘心。',
    ideal: [1, 1, 0, -1, 0, 1, -2, -2, 0, 1, 2, 0, 1, 1, 0],
  },
  {
    code: 'DEAD', name: '死者',
    tagline: '我，还活着吗？',
    desc: '你通关了999次之后发现游戏本身就没意思。你不是抑郁，你是终极贤者模式——看透了一切，然后觉得"就这？"。你独来独往，边界清晰如城墙，对人生没什么特别的追求。但偶尔，深夜三点，你还是会想：如果有什么值得在乎的就好了。',
    ideal: [0, 1, 0, 0, -1, 2, 0, 0, -2, -2, 0, 0, -2, 2, -1],
  },
  {
    code: 'IMFW', name: '废物',
    tagline: '我真的...是废物吗？',
    desc: '你精确感知最强WiFi信号的能力堪称超能力。你的执行力约等于零，决策力约等于负数，但你有一个别人没有的天赋——给你颗糖，你就能还一个信任的眼神。你不是废物，你只是还没找到那个让你想站起来的理由。',
    ideal: [-2, -1, -1, 0, 0, -1, 1, 0, -1, -2, -2, -2, 0, -1, 0],
  },
  {
    code: 'HHHH', name: '傻乐者',
    tagline: '哈哈哈哈哈哈',
    desc: '恭喜你，你的脑回路清奇到连算法都匹配不上你。你不属于任何一个已知人格类型，你是人格测试的BUG，是分类学的例外。但这恰恰说明你是独一无二的——或者说，你答题太随机了。无论如何，保持快乐就好。',
    ideal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    code: 'DRUNK', name: '酒鬼',
    tagline: '烈酒烧喉，不得不醉。',
    desc: '你选了"饮酒"还选了"白酒灌保温杯当水喝"，你已经不需要做剩下的题了——你需要的是放下酒杯。开个玩笑（也没有完全在开玩笑），这个测试最初就是为了劝人戒酒而生的。所以认真地说：少喝点，身体要紧。',
    ideal: null, // 酒鬼无需向量匹配，由特殊题直接触发
  },
];

/* ──────────────────────────────
   屏幕导航 & 首页交互
────────────────────────────── */

/** 切换可见屏幕 */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const screen = document.getElementById('screen-' + id);
  screen.classList.add('active');
  screen.scrollTop = 0;
}

/** 重置全局状态 */
function resetState() {
  G.current = 0;
  G.answers = new Array(QUESTIONS.length).fill(null);
  G.drinkGate = false;
  G.drinkTrigger = false;
  G.specialStep = 0;
}

/** 初始化：绑定按钮事件 */
function init() {
  document.getElementById('btn-start').addEventListener('click', () => {
    resetState();
    showScreen('special');
    renderSpecial();
  });
  document.getElementById('btn-back').addEventListener('click', goBack);
  document.getElementById('btn-special-back').addEventListener('click', goSpecialBack);
}
document.addEventListener('DOMContentLoaded', init);

/* ──────────────────────────────
   特殊题流程
────────────────────────────── */

/** 渲染当前特殊题 */
function renderSpecial() {
  const q = SPECIAL_QUESTIONS[G.specialStep];
  const container = document.getElementById('special-content');
  const backBtn = document.getElementById('btn-special-back');

  // 仅在第二步（饮酒追问）显示返回按钮
  backBtn.style.display = G.specialStep === 1 ? '' : 'none';

  let html = '<div class="quiz-card fade-in">';
  html += '<p class="question-text">' + q.text + '</p>';
  html += '<div class="options">';
  q.options.forEach((opt, i) => {
    html += '<div class="option-card" onclick="handleSpecialAnswer(' + i + ')">' + opt + '</div>';
  });
  html += '</div></div>';
  container.innerHTML = html;
}

/** 处理特殊题选项点击 */
function handleSpecialAnswer(index) {
  if (G.specialStep === 0) {
    if (index === 2) { // "饮酒"
      G.drinkGate = true;
      G.specialStep = 1;
      renderSpecial();
    } else {
      showScreen('quiz');
      renderQuestion();
    }
  } else {
    // 第二步：饮酒态度
    if (index === 1) { // "白酒灌保温杯当水喝"
      G.drinkTrigger = true;
    }
    showScreen('quiz');
    renderQuestion();
  }
}

/** 特殊题返回上一步 */
function goSpecialBack() {
  G.specialStep = 0;
  G.drinkGate = false;
  renderSpecial();
}

/* ──────────────────────────────
   答题引擎
────────────────────────────── */

/** 渲染当前常规题 */
function renderQuestion() {
  const q = QUESTIONS[G.current];
  const fill = document.getElementById('progress-fill');
  const text = document.getElementById('progress-text');

  // 更新进度条
  fill.style.width = ((G.current + 1) / QUESTIONS.length * 100) + '%';
  text.textContent = (G.current + 1) + '/' + QUESTIONS.length;

  // 第一题隐藏返回按钮
  document.getElementById('btn-back').style.display = G.current === 0 ? 'none' : '';

  // 构建题目卡片
  let html = '<div class="quiz-card fade-in">';
  html += '<p class="question-num">Q' + (G.current + 1) + '</p>';
  html += '<p class="question-text">' + q.text + '</p>';
  html += '<div class="options">';
  q.options.forEach((opt, i) => {
    const selected = G.answers[G.current] && G.answers[G.current].idx === i ? ' selected' : '';
    html += '<div class="option-card' + selected + '" onclick="handleAnswer(' + i + ')">' + opt + '</div>';
  });
  html += '</div></div>';

  document.getElementById('quiz-content').innerHTML = html;
}

/** 处理常规题选项点击 */
function handleAnswer(optionIndex) {
  const q = QUESTIONS[G.current];
  // 计分：正向 = index+1 (1,2,3)，反向 = 3-index (3,2,1)
  const val = q.reverse ? (3 - optionIndex) : (optionIndex + 1);

  G.answers[G.current] = { dim: q.dim, val: val, idx: optionIndex };

  // 视觉反馈
  const options = document.querySelectorAll('#quiz-content .option-card');
  options.forEach((el, i) => {
    el.classList.toggle('selected', i === optionIndex);
    el.style.pointerEvents = 'none'; // 防止重复点击
  });

  // 延迟自动跳转
  setTimeout(() => {
    if (G.current < QUESTIONS.length - 1) {
      G.current++;
      renderQuestion();
    } else {
      showScreen('loading');
      setTimeout(calculateResult, 2000);
    }
  }, 500);
}

/** 返回上一题 */
function goBack() {
  if (G.current > 0) {
    G.current--;
    renderQuestion();
  }
}

/* ──────────────────────────────
   计分算法（Task 7）
────────────────────────────── */

/** 汇总原始分 & 中心化 */
function calculateScores() {
  const raw = {};
  DIMS.forEach(d => raw[d] = 0);
  G.answers.forEach(a => {
    if (a) raw[a.dim] += a.val;
  });
  const centered = DIMS.map(d => raw[d] - 4);
  return { raw, centered };
}

/** 欧氏距离 */
function euclideanDistance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2;
  return Math.sqrt(sum);
}

/** 匹配最佳人格类型 */
function matchPersonality(centered) {
  if (G.drinkTrigger) return PERSONALITIES.find(p => p.code === 'DRUNK');

  let best = null, bestDist = Infinity;
  for (const p of PERSONALITIES) {
    if (p.code === 'DRUNK' || p.code === 'HHHH' || !p.ideal) continue;
    const dist = euclideanDistance(centered, p.ideal);
    if (dist < bestDist) { bestDist = dist; best = p; }
  }

  if (bestDist > 5.0) return PERSONALITIES.find(p => p.code === 'HHHH');
  return best;
}

/** 计算结果并跳转结果页 */
function calculateResult() {
  const { raw, centered } = calculateScores();
  const personality = matchPersonality(centered);

  const modelScores = MODELS.map(m => ({
    key: m.key,
    name: m.name,
    score: m.dims.reduce((sum, d) => sum + (raw[d] - 4), 0),
  }));

  showScreen('result');
  renderResult(personality, modelScores);
}

/* ──────────────────────────────
   结果页渲染（Task 8）
────────────────────────────── */

/** 显示 toast 提示 */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

/** 渲染结果页 */
function renderResult(personality, modelScores) {
  const container = document.getElementById('result-content');
  let html = '<div class="result-card fade-in">';
  html += '<p class="result-code">' + personality.code + '</p>';
  html += '<p class="result-name">' + personality.name + '</p>';
  html += '<p class="result-tagline">' + personality.tagline + '</p>';
  html += '<p class="result-desc">' + personality.desc + '</p>';
  html += '</div>';

  html += '<div class="chart"></div>';

  html += '<div class="result-actions">';
  html += '<button class="btn btn-secondary" id="btn-share">复制图片分享</button>';
  html += '<button class="btn btn-secondary" id="btn-retry">重新测试</button>';
  html += '</div>';

  container.innerHTML = html;

  // 渲染柱状图
  renderBarChart(modelScores, container.querySelector('.chart'));

  // 绑定按钮事件
  document.getElementById('btn-share').addEventListener('click', () => shareResult(personality, modelScores));
  document.getElementById('btn-retry').addEventListener('click', () => {
    resetState();
    showScreen('home');
  });
}

/** 渲染水平条形图 */
function renderBarChart(modelScores, container) {
  if (G.drinkTrigger) {
    container.innerHTML = '<p class="chart-special">🍺 这位朋友，你需要的不是人格分析，是戒酒热线</p>';
    return;
  }

  let html = '<p class="chart-title">五大模型得分</p>';
  modelScores.forEach(m => {
    const pct = Math.abs(m.score) / 6 * 50;
    const isPos = m.score >= 0;
    const barStyle = isPos
      ? 'left:50%;width:' + pct + '%'
      : 'right:50%;width:' + pct + '%';
    const barClass = isPos ? 'positive' : 'negative';
    html += '<div class="chart-row">' +
      '<span class="chart-label">' + m.name + '</span>' +
      '<div class="chart-track">' +
        '<div class="chart-center-line"></div>' +
        '<div class="chart-bar ' + barClass + '" style="' + barStyle + '"></div>' +
      '</div>' +
      '<span class="chart-value">' + (m.score > 0 ? '+' : '') + m.score + '</span>' +
    '</div>';
  });

  // 检测是否为 HHHH（全零）
  const isHHHH = modelScores.every(m => m.score === 0);
  if (isHHHH) {
    html += '<p class="chart-note">你的数据让算法陷入了沉思</p>';
  }

  container.innerHTML = html;
}

/* ──────────────────────────────
   分享卡片（Canvas 绘制）
────────────────────────────── */

/** Canvas 上自动换行绘制文本，返回实际绘制高度 */
function wrapText(ctx, text, x, startY, maxWidth, lineHeight) {
  let y = startY;
  let line = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = ch;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) { ctx.fillText(line, x, y); y += lineHeight; }
  return y - startY;
}

/** 绘制圆角矩形 */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/** 生成分享卡片图片 */
function drawShareCard(personality, modelScores) {
  const W = 750, H = 1050;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const pad = 60;      // 左右内边距
  const cw = W - pad * 2; // 内容宽度

  // ── 背景 ──
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#f8fff8');
  grad.addColorStop(1, '#e8f5e9');
  roundRect(ctx, 0, 0, W, H, 32);
  ctx.fillStyle = grad;
  ctx.fill();

  // ── 白色卡片区域 ──
  roundRect(ctx, 30, 30, W - 60, H - 60, 22);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();

  let y = 80;

  // ── 顶部小标签 ──
  ctx.textAlign = 'center';
  ctx.font = '26px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#6c8d71';
  ctx.fillText('SBTI 人格测试', W / 2, y);
  y += 20;

  // ── 分隔线 ──
  ctx.strokeStyle = '#6c8d71';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 40, y);
  ctx.lineTo(W / 2 + 40, y);
  ctx.stroke();
  y += 50;

  // ── 人格代号（大字） ──
  ctx.font = 'bold 80px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#4d6a53';
  ctx.fillText(personality.code, W / 2, y);
  y += 30;

  // ── 中文名 ──
  ctx.font = '36px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#2d3a2e';
  ctx.fillText(personality.name, W / 2, y);
  y += 40;

  // ── 标语 ──
  ctx.font = 'italic 24px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#5a6b5c';
  ctx.fillText('"' + personality.tagline + '"', W / 2, y);
  y += 40;

  // ── 分隔线 ──
  ctx.strokeStyle = 'rgba(108,141,113,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, y);
  ctx.lineTo(W - pad, y);
  ctx.stroke();
  y += 30;

  // ── 描述文字 ──
  ctx.textAlign = 'left';
  ctx.font = '22px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#2d3a2e';
  const descHeight = wrapText(ctx, personality.desc, pad, y, cw, 36);
  y += descHeight + 20;

  // ── 分隔线 ──
  ctx.strokeStyle = 'rgba(108,141,113,0.2)';
  ctx.beginPath();
  ctx.moveTo(pad, y);
  ctx.lineTo(W - pad, y);
  ctx.stroke();
  y += 30;

  // ── 五大模型条形图 ──
  if (!G.drinkTrigger) {
    ctx.textAlign = 'center';
    ctx.font = '20px -apple-system, "PingFang SC", sans-serif';
    ctx.fillStyle = '#5a6b5c';
    ctx.fillText('五大模型得分', W / 2, y);
    y += 28;

    const barH = 18, barGap = 30;
    const labelW = 90, trackL = pad + labelW, trackW = cw - labelW - 50;

    modelScores.forEach(m => {
      // 标签
      ctx.textAlign = 'right';
      ctx.font = '18px -apple-system, "PingFang SC", sans-serif';
      ctx.fillStyle = '#5a6b5c';
      ctx.fillText(m.name, pad + labelW - 10, y + barH / 2 + 6);

      // 轨道背景
      roundRect(ctx, trackL, y, trackW, barH, 6);
      ctx.fillStyle = '#f0f4f0';
      ctx.fill();

      // 中线
      ctx.strokeStyle = 'rgba(108,141,113,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(trackL + trackW / 2, y);
      ctx.lineTo(trackL + trackW / 2, y + barH);
      ctx.stroke();

      // 数据条
      const pct = Math.abs(m.score) / 6;
      const barW = pct * trackW / 2;
      if (m.score >= 0) {
        roundRect(ctx, trackL + trackW / 2, y, barW, barH, 6);
        ctx.fillStyle = '#6c8d71';
      } else {
        roundRect(ctx, trackL + trackW / 2 - barW, y, barW, barH, 6);
        ctx.fillStyle = '#b0b8b1';
      }
      ctx.fill();

      // 数值
      ctx.textAlign = 'left';
      ctx.font = '16px -apple-system, "PingFang SC", sans-serif';
      ctx.fillStyle = '#5a6b5c';
      ctx.fillText((m.score > 0 ? '+' : '') + m.score, trackL + trackW + 8, y + barH / 2 + 5);

      y += barGap;
    });
  } else {
    ctx.textAlign = 'center';
    ctx.font = '22px -apple-system, "PingFang SC", sans-serif';
    ctx.fillStyle = '#5a6b5c';
    ctx.fillText('🍺 少喝点，身体要紧', W / 2, y);
    y += 40;
  }

  // ── 底部水印 ──
  ctx.textAlign = 'center';
  ctx.font = '18px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#8a9b8c';
  ctx.fillText('limo233-dev.github.io/sbti-test', W / 2, H - 50);

  return canvas;
}

/** 分享结果（生成图片并复制到剪贴板） */
async function shareResult(personality, modelScores) {
  showToast('正在生成图片...');

  const canvas = drawShareCard(personality, modelScores);

  try {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast('图片已复制到剪贴板');
  } catch {
    // 降级：下载图片
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sbti-' + personality.code + '.png';
    a.click();
    showToast('图片已保存');
  }
}
