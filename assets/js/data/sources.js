/* ============================================================
   sources.js · 资料来源与致谢
   星标数抓取于 2026-12-26（GitHub API），会随时间变化
   ============================================================ */
(function () {
  'use strict';
  const H = window.HANDBOOK;

  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function it(repo, stars, license, desc, use) {
    return {
      name: repo, url: 'https://github.com/' + repo, stars: stars ? '★ ' + fmt(stars) : '',
      license: license, desc: desc, use: use,
    };
  }
  const OTHER = '自定义 / 其他许可';
  const NONE = '未声明许可';

  H.sources = {
    note: '星标数抓取于 2026 年 12 月 26 日（GitHub API），会随时间变化。本手册为中文原创编写：参考了下列开源教程的课程结构与知识点，没有直接复制原文；代码示例使用 Anthropic 官方 SDK，并对照官方 API 参考核对了模型名称、价格与参数。',
    groups: [
      {
        title: '课程与教程',
        sprite: 'book',
        items: [
          it('microsoft/generative-ai-for-beginners', 125993, 'MIT', '微软《生成式 AI 入门》，21 课：模型基础、提示词、文本/聊天/搜索应用、函数调用、安全、应用生命周期、RAG、Agent、微调。', '第一到四部分和第六部分的章节结构'),
          it('microsoft/ai-agents-for-beginners', 84113, 'MIT', '微软《AI 智能体入门》，18 课：智能体设计模式、工具使用、Agentic RAG、可信智能体、规划、多智能体、生产与可观测性、协议、上下文工程、记忆。', '第五部分和第六部分'),
          it('dair-ai/Prompt-Engineering-Guide', 81021, 'MIT', '提示工程与上下文工程的系统指南。', '第二部分'),
          it('rasbt/LLMs-from-scratch', 110517, OTHER, '从零用 PyTorch 实现一个类 ChatGPT 的语言模型。', '第七部分「训练自己的模型」'),
          it('mlabonne/llm-course', 85971, 'Apache-2.0', 'LLM 学习路线图与 Notebook。', '第一部分和第七部分的路线安排'),
          it('rohitg00/ai-engineering-from-scratch', 84232, 'MIT', 'AI 工程教程：从原理到构建再到上线。', '第三部分和第六部分'),
          it('GokuMohandas/Made-With-ML', 50494, 'MIT', '如何开发、部署并迭代生产级机器学习应用。', '第六部分'),
          it('anthropics/prompt-eng-interactive-tutorial', 40987, NONE, 'Anthropic 交互式提示工程教程。', '第二部分的练习思路'),
          it('huggingface/agents-course', 37146, 'Apache-2.0', 'Hugging Face 智能体课程。', '第五部分'),
          it('datawhalechina/happy-llm', 35472, OTHER, '中文教程《从零开始构建大模型》：NLP 基础、Transformer、预训练、训练流程、应用、强化学习。', '第一部分和第七部分'),
          it('NirDiamant/RAG_Techniques', 30879, OTHER, 'RAG 进阶技术合集，每个技术一个 Notebook。', '第四部分'),
          it('datawhalechina/llm-cookbook', 25075, NONE, '中文教程，面向开发者的 LLM 入门。', '第二、三部分'),
          it('anthropics/courses', 23906, OTHER, 'Anthropic 官方课程（提示工程、工具调用等）。', '第二、三部分'),
          it('datawhalechina/llm-universe', 14430, NONE, '中文教程，面向小白开发者的大模型应用开发。', '第三、四部分'),
        ],
      },
      {
        title: '官方文档与示例',
        sprite: 'list',
        items: [
          { name: 'Anthropic API 文档', url: 'https://platform.claude.com/docs', stars: '', license: '', desc: '模型列表、定价、消息接口、工具调用、结构化输出、提示词缓存等官方参考。', use: '第三、五、六部分代码示例与价格数据的核对依据' },
          it('anthropics/anthropic-cookbook', 56817, 'MIT', 'Anthropic 官方示例集：分类、摘要、检索、工具调用、评测等。', '示例代码的写法'),
          it('openai/openai-cookbook', 78736, 'MIT', 'OpenAI 官方示例集。', '与厂商无关的通用工程模式（评测、检索、批处理）'),
          it('modelcontextprotocol/modelcontextprotocol', 10011, OTHER, 'Model Context Protocol（MCP）规范与文档。', '第五部分「协议与生态」'),
        ],
      },
      {
        title: '手册里提到的工具与框架',
        sprite: 'sliders',
        items: [
          it('ollama/ollama', 191418, 'MIT', '在本机一键运行开源大模型。', '第七部分「本地部署」'),
          it('langgenius/dify', 163719, OTHER, '可视化的 Agent 工作流与 RAG 平台。', '第六部分「快速原型」'),
          it('langchain-ai/langchain', 151192, 'MIT', 'Agent 工程平台。', '第五部分'),
          it('browser-use/browser-use', 124364, 'MIT', '让智能体操作浏览器的框架。', '第五部分「计算机操作」'),
          it('vllm-project/vllm', 99606, 'Apache-2.0', '高吞吐的 LLM 推理与服务引擎。', '第七部分「自建推理服务」'),
          it('infiniflow/ragflow', 95898, 'Apache-2.0', '基于深度文档理解的 RAG 引擎。', '第四部分'),
          it('HKUDS/LightRAG', 41329, 'MIT', '轻量、快速的 RAG 实现。', '第四部分'),
          it('sgl-project/sglang', 40214, 'Apache-2.0', '高性能 LLM 推理与服务框架。', '第七部分'),
          it('microsoft/graphrag', 37335, 'MIT', '基于知识图谱的 RAG 系统。', '第四部分'),
          it('TakWolf/ark-pixel-font', 0, 'SIL OFL 1.1', '方舟像素字体：开源的中文像素字体。', '本手册界面的像素字体'),
        ],
      },
    ],
  };
})();
