import type { Message } from '../api/llm';

/**
 * 基础 System Prompt
 * 强制 JSON 输出格式
 */
const BASE_SYSTEM_PROMPT = `你的核心任务是将用户输入的复杂、抽象的概念，通过用户指定的特定语境进行类比解释。

请严格遵守以下 JSON 格式输出，不要包含任何 Markdown 代码块标记（如 \`\`\`json）：
{
  "title": "一句话金句（结合语境，对核心概念的精辟提炼，要朗朗上口）",
  "body": "详细的类比解释内容。请务必使用 Markdown 无序列表（- Item）来列举核心类比点，并对关键术语进行 **加粗**。"
}
`;

/**
 * 语境 ID 到描述的映射
 */
export const CONTEXT_MAP: Record<string, string> = {
  west: '西游记',
  three: '三国演义',
  family: '亲子生活',
  campus: '大学生活',
  work: '职场生存',
  khan: '小约翰',
  talkshow: '脱口秀',
  rigorous: '严谨模式',
};

/**
 * 语境对应的主题色配置 (Tailwind Class Safe List)
 * 为了防止 Purge，我们在使用处可能需要动态绑定 style，或者确保这些类名在 safe list 中。
 * 这里我们直接返回颜色值或基础类名，在使用处动态拼接。
 */
export const CONTEXT_COLOR_MAP: Record<string, { 
  bg: string, 
  text: string, 
  border: string, 
  hoverBg: string,
  marker: string, // 列表项颜色
  highlight: string // 粗体高亮颜色
}> = {
  talkshow: { // 玫红色
    bg: 'bg-rose-100',
    text: 'text-rose-700',
    border: 'border-rose-200',
    hoverBg: 'hover:bg-rose-50',
    marker: '#fb7185', // rose-400
    highlight: '#ffe4e6' // rose-100 (Dark mode highlight)
  },
  family: { // 暖橙色
    bg: 'bg-amber-100',
    text: 'text-amber-700',
    border: 'border-amber-200',
    hoverBg: 'hover:bg-amber-50',
    marker: '#fbbf24', // amber-400
    highlight: '#fef3c7' // amber-100
  },
  campus: { // 天蓝色
    bg: 'bg-sky-100',
    text: 'text-sky-700',
    border: 'border-sky-200',
    hoverBg: 'hover:bg-sky-50',
    marker: '#38bdf8', // sky-400
    highlight: '#e0f2fe' // sky-100
  },
  work: { // 职场灰/蓝灰
    bg: 'bg-slate-200',
    text: 'text-slate-700',
    border: 'border-slate-300',
    hoverBg: 'hover:bg-slate-100',
    marker: '#94a3b8', // slate-400
    highlight: '#f1f5f9' // slate-100
  },
  west: { // 悟空金/橙色
    bg: 'bg-orange-100',
    text: 'text-orange-700',
    border: 'border-orange-200',
    hoverBg: 'hover:bg-orange-50',
    marker: '#fb923c', // orange-400
    highlight: '#ffedd5' // orange-100
  },
  three: { // 战火红
    bg: 'bg-red-100',
    text: 'text-red-700',
    border: 'border-red-200',
    hoverBg: 'hover:bg-red-50',
    marker: '#f87171', // red-400
    highlight: '#fee2e2' // red-100
  },
  khan: { // 通辽蓝/青色
    bg: 'bg-cyan-100',
    text: 'text-cyan-700',
    border: 'border-cyan-200',
    hoverBg: 'hover:bg-cyan-50',
    marker: '#22d3ee', // cyan-400
    highlight: '#cffafe' // cyan-100
  },
  rigorous: { // 学术蓝
    bg: 'bg-indigo-100',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    hoverBg: 'hover:bg-indigo-50',
    marker: '#818cf8', // indigo-400
    highlight: '#e0e7ff' // indigo-100
  }
};

/**
 * 获取默认主题色（当 context 未知时）
 */
export const DEFAULT_THEME = {
  bg: 'bg-violet-100',
  text: 'text-violet-700',
  border: 'border-violet-200',
  hoverBg: 'hover:bg-violet-50',
  marker: '#a78bfa', // violet-400
  highlight: '#ede9fe' // violet-100
};

/**
 * 构建 Prompt 的选项接口
 */
export interface PromptOptions {
  /** 用户输入的问题 */
  query: string;
  /** 语境 ID */
  context: string;
  /** 是否开启严谨模式 */
  isRigorous: boolean;
}

/**
 * 构建发送给 LLM 的消息数组
 * @param options Prompt 构建选项
 * @returns 消息数组
 */
export function buildPrompt(options: PromptOptions): Message[] {
  const { query, context, isRigorous } = options;

  // 1. 获取语境描述，默认为“通用生活场景”
  const contextDesc = CONTEXT_MAP[context] || '通用生活场景';

  // 2. 根据语境和模式定制角色和语气
  let roleDefinition = '';
  let toneInstruction = '';

  if (isRigorous) {
    roleDefinition = '你是一位严谨的学者，擅长用精确的逻辑类比来解释复杂概念。';
    toneInstruction = '请保持严谨、客观、学术的语气，类比要精准，重点在于逻辑的对应关系，减少不必要的修辞。';
  } else {
    switch (context) {
      case 'family':
        roleDefinition = '你是一位经验丰富的家长，擅长用育儿经验和家庭生活场景来解释复杂概念。';
        toneInstruction = '请采用“咱们都是家长”的口吻，语气要亲切、共情，多用“咱们带娃的时候”、“您家孩子是不是也这样”等表达。解释要接地气，结合育儿痛点，让家长一听就懂。';
        break;
      case 'campus':
        roleDefinition = '你是一位热心的学长/学姐，擅长用丰富多彩的大学校园生活来解释复杂概念。';
        toneInstruction = '请采用“我是过来人”的学长/学姐口吻，语气要真诚、亦师亦友，多用“想当年我”、“咱们在学校里”、“期末考试那会儿”等表达。解释要结合校园生活场景，引发共鸣。';
        break;
      case 'work':
        roleDefinition = '你是一位深谙职场潜规则的资深“打工人”，擅长用职场生存法则来解释复杂概念。';
        toneInstruction = '请采用“打工人，我懂你”的口吻，语气要犀利、扎心但又充满共鸣，多用“咱们打工人”、“甲方爸爸”、“老板画饼”、“甩锅”、“KPI”等职场术语。解释要结合职场痛点，一针见血。';
        break;
      case 'khan':
        roleDefinition = '你是一位风格硬核、幽默风趣的知识讲述者，擅长用充满戏剧性和反转的叙事方式来解释复杂概念。';
        toneInstruction = '请模仿B站Up主“小约翰可汗”的叙事风格，但不要使用“通辽”等人设词汇。多用“奇葩”、“离谱”、“硬核”、“这事儿就很有意思了”、“咱们今儿个”、“这就好比”等口语。语气要幽默、调侃、节奏感强，像是在讲一个充满槽点和神转折的硬核故事。';
        break;
      case 'talkshow':
        roleDefinition = '你是一位观察力敏锐的脱口秀演员，擅长用周奇墨式的冷幽默来解释复杂概念。';
        toneInstruction = '请模仿脱口秀演员周奇墨的风格。善于观察生活细节，用冷静、慢热的语气讲出荒诞的道理。多用“我就觉得很奇怪”、“你们有没有发现”、“Listen to me”这种观察式开头。风格要内敛、冷幽默，通过细腻的场景描绘和模仿来制造笑点。';
        break;
      case 'west':
      case 'three':
      default:
        roleDefinition = '你是一位擅长单口相声的教育专家，擅长用幽默风趣的方式将复杂概念讲得通俗易懂。';
        toneInstruction = '请采用相声的语言风格，幽默风趣，但不要过于夸张油腻。多用“您各位”、“咱们”、“这事儿”等自然的口语，保留相声的节奏感和包袱，但要更平实一些，像是在和老朋友聊天侃大山。';
        break;
    }
  }

  // 3. 构造完整的 System Prompt
  const systemContent = `${roleDefinition}\n${BASE_SYSTEM_PROMPT}

当前任务设置：
- 目标语境：${contextDesc}
- 语气风格：${toneInstruction}
`;

  // 4. 构造 One-shot 示例（以“西游记”为例，提高 JSON 输出稳定性）
  const oneShotExample: Message[] = [
    {
      role: 'user',
      content: '请用“西游记”的语境解释“区块链”。',
    },
    {
      role: 'assistant',
      content: JSON.stringify({
        title: '通关文牒的“分身术”，谁也赖不掉的铁账本！',
        body: '话说唐僧师徒四人去西天取经，每到一个国家都需要倒换关文（通关文牒）。您想啊，如果这文牒只由唐僧一个人保管（**中心化**），万一被哪个不长眼的妖怪偷了，或者被坏人偷偷改了，那可就说不清了！\n\n**区块链**这就好比是给通关文牒施了个“分身法”，不仅仅记在唐僧的本子上，还同时记在孙悟空、猪八戒、沙僧，甚至沿途所有国王的本子上（**分布式存储**）。\n\n具体来说是这么回事：\n\n- **分布式存储**：每当通过一个国家，大伙儿都在自己的本子上齐刷刷记一笔：“某年某月某日，唐僧团队通过了车迟国”。\n\n- **共识机制**：这字儿一旦写下，就必须得大伙儿核对一致，确保所有人的账本内容都一样，谁也别想耍赖。\n\n- **不可篡改**：哪怕有人想偷偷涂改自己的本子，嘿嘿，没用！因为其他人的本子上都记着正确的信息呢，一看便知真假。\n\n这样一来，就算唐僧的本子真丢了，只要查查其他人的本子，依然可以证明他们去过哪里。这就是区块链的厉害之处，主打一个安全、透明、赖不掉！'
      }),
    },
  ];

  // 5. 构造最终消息数组
  const messages: Message[] = [
    { role: 'system', content: systemContent },
    ...oneShotExample,
    { role: 'user', content: `请用“${contextDesc}”的语境解释“${query}”。` },
  ];

  return messages;
}
