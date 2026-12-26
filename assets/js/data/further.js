/* ============================================================
   further.js · 每关的延伸阅读
   指向本关内容参考的开源教程具体章节（链接核对于 2026-12-26）
   ============================================================ */
(function () {
  'use strict';
  const H = window.HANDBOOK;

  const MS_G = 'microsoft/generative-ai-for-beginners';
  const MS_A = 'microsoft/ai-agents-for-beginners';
  const HW = 'datawhalechina/happy-llm';
  const LU = 'datawhalechina/llm-universe';
  const DOCS = 'https://platform.claude.com/docs';

  // r: 仓库；p: 仓库内路径（可选）；u: 直接给完整链接（可选）；n: 说明
  H.further = {
    p0c1: [
      { r: 'mlabonne/llm-course', n: '一份按「基础 → 科学家 → 工程师」分叉的学习路线图，本手册的章节顺序参考了它。' },
      { r: MS_G, n: '微软《生成式 AI 入门》的课程总览：21 课，覆盖从概念到微调的全景。' },
    ],
    p0c2: [
      { r: MS_G, p: '01-introduction-to-genai', n: '第 1 课：生成式 AI 与大语言模型是什么。' },
    ],
    p0c3: [
      { r: LU, p: 'docs/C2', n: '第二章《使用 LLM API 开发应用》：从申请密钥到第一次调用的完整准备。' },
      { u: DOCS, n: 'Anthropic 官方文档：SDK 安装、认证方式、模型 ID 的权威来源。' },
    ],
    p1c1: [
      { r: MS_G, p: '01-introduction-to-genai', n: '第 1 课：几个概念之间的关系。' },
      { r: HW, p: 'docs/chapter1', n: '第一章《NLP 基础概念》：从词向量到语言模型的中文讲解。' },
    ],
    p1c2: [
      { r: HW, p: 'docs/chapter1', n: '第一章：语言模型如何「预测下一个词」，含 n-gram 到神经语言模型的演进。' },
      { r: HW, p: 'docs/chapter4', n: '第四章《大语言模型》：大模型的整体图景。' },
    ],
    p1c3: [
      { r: HW, p: 'docs/chapter2', n: '第二章《Transformer 架构》：注意力机制逐层拆解，配图和公式。' },
    ],
    p1c4: [
      { r: MS_G, p: '02-exploring-and-comparing-different-llms', n: '第 2 课：模型分类、选型与测试迭代。' },
      { r: MS_G, p: '19-slm', n: '第 19 课：小语言模型——什么时候小模型就够用。' },
    ],
    p1c5: [
      { r: MS_G, p: '03-using-generative-ai-responsibly', n: '第 3 课：负责任地使用生成式 AI，幻觉、偏见与风险。' },
    ],
    p2c1: [
      { r: MS_G, p: '04-prompt-engineering-fundamentals', n: '第 4 课：提示工程基础。' },
      { r: 'dair-ai/Prompt-Engineering-Guide', n: '最全的提示工程知识库，适合当字典查。' },
    ],
    p2c2: [
      { r: 'anthropics/prompt-eng-interactive-tutorial', n: 'Anthropic 的交互式提示工程教程：边学边练，每章有习题。' },
      { r: MS_G, p: '04-prompt-engineering-fundamentals', n: '第 4 课：提示词的要素与写法。' },
    ],
    p2c3: [
      { r: MS_A, p: '12-context-engineering', n: '第 12 课：面向智能体的上下文工程——写、选、压、隔四种策略。' },
    ],
    p2c4: [
      { r: MS_G, p: '05-advanced-prompts', n: '第 5 课：进阶提示技巧：示例、思维链、输出格式。' },
      { r: 'anthropics/anthropic-cookbook', n: '官方示例集：结构化输出、分类、摘要等可直接运行的 Notebook。' },
    ],
    p2c5: [
      { r: LU, p: 'docs/C5', n: '第五章《系统评估与优化》：怎么用评测数据迭代。' },
      { r: 'anthropics/anthropic-cookbook', n: '官方示例集里的评测章节：如何设计判据、如何用模型当裁判。' },
    ],
    p3c1: [
      { r: LU, p: 'docs/C2', n: '第二章：使用 LLM API 开发应用，附完整示例。' },
      { u: DOCS, n: 'Anthropic 官方文档：参数、错误码、模型列表。' },
    ],
    p3c2: [
      { r: MS_G, p: '07-building-chat-applications', n: '第 7 课：构建聊天应用——多轮对话、上下文与流式。' },
    ],
    p3c3: [
      { u: DOCS, n: 'Anthropic 官方文档：参数说明、思考与 effort、错误码、速率限制。' },
      { r: LU, p: 'docs/C2', n: '第二章：API 调用的常见问题。' },
    ],
    p3c4: [
      { u: DOCS, n: 'Anthropic 官方文档：提示词缓存与定价。' },
      { r: 'anthropics/anthropic-cookbook', n: '官方示例集：缓存、批处理等降本示例。' },
    ],
    p3c5: [
      { r: MS_G, p: '06-text-generation-apps', n: '第 6 课：构建文本生成应用——从原型到可用工具。' },
      { r: 'datawhalechina/llm-cookbook', n: '中文的开发者向 LLM 入门教程，示例可直接运行。' },
    ],
    p4c1: [
      { r: MS_G, p: '15-rag-and-vector-databases', n: '第 15 课：RAG 与向量数据库。' },
      { r: LU, p: 'docs/C3', n: '第三章《搭建知识库》：为什么需要知识库。' },
    ],
    p4c2: [
      { r: MS_G, p: '15-rag-and-vector-databases', n: '第 15 课：嵌入与向量检索。' },
      { r: LU, p: 'docs/C3', n: '第三章：向量数据库与 Embedding 的中文讲解。' },
    ],
    p4c3: [
      { r: LU, p: 'docs/C3', n: '第三章：文档切分、清洗与入库。' },
      { r: 'NirDiamant/RAG_Techniques', n: '几十种 RAG 技术的 Notebook 合集，切分策略尤其齐全。' },
    ],
    p4c4: [
      { r: 'NirDiamant/RAG_Techniques', n: '检索、混合搜索、重排、查询改写等技术的实现。' },
      { r: LU, p: 'docs/C4', n: '第四章《构建 RAG 应用》：检索、生成与引用。' },
      { r: MS_A, p: '05-agentic-rag', n: '第 5 课：让智能体自己决定怎么检索（Agentic RAG）。' },
    ],
    p4c5: [
      { r: LU, p: 'docs/C5', n: '第五章：RAG 系统的评估与优化。' },
      { r: MS_A, p: '10-ai-agents-production', n: '第 10 课：可观测性与评测的通用方法。' },
    ],
    p5c1: [
      { r: MS_A, p: '01-intro-to-ai-agents', n: '第 1 课：智能体是什么、什么时候该用。' },
      { r: MS_G, p: '17-ai-agents', n: '第 17 课：智能体入门。' },
    ],
    p5c2: [
      { r: MS_A, p: '04-tool-use', n: '第 4 课：工具使用设计模式。' },
      { r: MS_G, p: '11-integrating-with-function-calling', n: '第 11 课：函数调用。' },
      { u: 'https://huggingface.co/learn/agents-course/en/unit1/introduction', n: 'Hugging Face 智能体课程第 1 单元：智能体与工具。' },
    ],
    p5c3: [
      { r: MS_A, p: '06-building-trustworthy-agents', n: '第 6 课：构建可信的智能体——安全、权限与人工介入。' },
      { r: MS_A, p: '18-securing-ai-agents', n: '第 18 课：智能体行为的可验证留痕。' },
    ],
    p5c4: [
      { r: MS_A, p: '07-planning-design', n: '第 7 课：规划设计。' },
      { r: MS_A, p: '08-multi-agent', n: '第 8 课：多智能体设计模式。' },
      { r: MS_A, p: '13-agent-memory', n: '第 13 课：智能体记忆。' },
      { r: MS_A, p: '11-agentic-protocols', n: '第 11 课：MCP、A2A 等协议。' },
    ],
    p5c5: [
      { r: MS_A, p: '10-ai-agents-production', n: '第 10 课：智能体的可观测性与评测。' },
      { u: 'https://huggingface.co/learn/agents-course/en/bonus-unit2/introduction', n: 'Hugging Face 课程加餐单元：追踪与评测智能体。' },
    ],
    p6c1: [
      { r: 'GokuMohandas/Made-With-ML', n: '如何开发、测试、部署并迭代生产级机器学习应用。' },
      { r: 'rohitg00/ai-engineering-from-scratch', n: '从原理到构建再到上线的 AI 工程教程。' },
    ],
    p6c2: [
      { r: MS_A, p: '10-ai-agents-production', n: '第 10 课：生产环境里的可观测性。' },
      { r: 'GokuMohandas/Made-With-ML', n: '测试、监控与数据闭环的工程实践。' },
    ],
    p6c3: [
      { r: MS_A, p: '16-deploying-scalable-agents', n: '第 16 课：规模化部署——路由、缓存、成本与延迟控制。' },
      { r: 'rohitg00/ai-engineering-from-scratch', n: '成本、延迟与容量的工程处理。' },
    ],
    p6c4: [
      { r: MS_G, p: '13-securing-ai-applications', n: '第 13 课：保护生成式 AI 应用。' },
      { r: MS_A, p: '06-building-trustworthy-agents', n: '第 6 课：风险识别与缓解。' },
    ],
    p6c5: [
      { r: MS_G, p: '14-the-generative-ai-application-lifecycle', n: '第 14 课：生成式 AI 应用的生命周期与运维。' },
      { r: 'GokuMohandas/Made-With-ML', n: '部署、监控与持续迭代。' },
    ],
    p7c1: [
      { r: 'ollama/ollama', n: '本地运行大模型最常用的工具，仓库里有模型库和使用说明。' },
      { r: MS_G, p: '16-open-source-models', n: '第 16 课：开源模型。' },
      { r: MS_A, p: '17-creating-local-ai-agents', n: '第 17 课：本地智能体——小模型的能力边界与混合架构。' },
    ],
    p7c2: [
      { r: MS_G, p: '18-fine-tuning', n: '第 18 课：微调。' },
      { u: 'https://huggingface.co/learn/agents-course/en/bonus-unit1/introduction', n: 'Hugging Face 课程加餐：为函数调用微调模型。' },
    ],
    p7c3: [
      { r: HW, n: '一个由中文社区协作维护的教程项目：从它的 issue、勘误和讨论开始参与最自然。' },
    ],
    p7c4: [
      { r: 'rasbt/LLMs-from-scratch', n: '从零用 PyTorch 写一个类 ChatGPT 的语言模型，本关复现阶梯的最佳起点。' },
      { r: HW, p: 'docs/chapter5', n: '第五章《动手搭建大模型》。' },
      { r: HW, p: 'docs/chapter6', n: '第六章《大模型训练实践》。' },
    ],
    p7c5: [
      { r: MS_G, p: '12-designing-ux-for-ai-applications', n: '第 12 课：为 AI 应用设计体验——用户信什么、不信什么。' },
      { r: 'Shubhamsaboo/awesome-llm-apps', n: '几百个可运行的 LLM 应用示例，用来看「别人在做什么」。' },
    ],
  };
})();
