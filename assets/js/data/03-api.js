/* ============================================================
   第三部分 · 动手：调用 API 构建应用
   ============================================================ */
(function () {
  'use strict';
  const H = window.HANDBOOK;

  H.parts.push({
    id: 'p3',
    no: 3,
    title: '动手',
    subtitle: '调用 API 构建应用',
    sprite: 'terminal',
    hue: '#06d6a0',
    tagline: '从「会聊天」到「会写程序」。所有示例都真实可运行。',
    goals: [
      '跑通第一次 API 调用，看懂每一行',
      '会写多轮对话和流式输出',
      '知道每个关键参数的作用，能正确处理错误',
      '会用提示词缓存和选型把成本压下来',
      '独立完成一个带流式、错误处理和用量统计的命令行工具',
    ],
    chapters: [
      {
        id: 'p3c1',
        title: '第一次 API 调用',
        blurb: '装 SDK、配认证、十几行代码拿到第一个回答。逐行讲清每个参数。',
        minutes: 18,
        body: `
<h2>API 是什么</h2>
<p>聊天产品是给<strong>人</strong>用的界面；API 是给<strong>程序</strong>用的接口。你的代码发一个 HTTP 请求到模型服务，服务返回结果。整个过程和你调天气接口、支付接口没有本质区别。</p>
<p>它的价值在于：可以把模型嵌进<strong>任何</strong>程序——批量处理一万条数据、接到你的网站后端、做成命令行工具。</p>

<h2>第一步：装 SDK 并配置认证</h2>
${H.code('bash', '终端', `
uv venv --python=3.12
source .venv/bin/activate
uv pip install anthropic

# 推荐：浏览器登录，不需要手动管理密钥
# （没有 ant 命令的话先装一次：curl -fsSL https://platform.claude.com/install/ant.sh | sh）
ant auth login

# 或者：使用 API 密钥（放在环境变量里）
export ANTHROPIC_API_KEY="sk-ant-你的密钥"
`)}

<h2>第二步：写下第一个程序</h2>
${H.code('python', 'hello.py', `
import anthropic

# 零参数构造：自动读取环境变量或 ant 登录信息
client = anthropic.Anthropic()

response = client.messages.create(
    model="claude-opus-5-6",        # 用哪个模型
    max_tokens=16000,               # 回答最多多少 token
    messages=[
        {"role": "user", "content": "用一句话解释什么是大语言模型。"}
    ],
)

# content 是一个「内容块」列表，可能包含文字、思考、工具调用
for block in response.content:
    if block.type == "text":
        print(block.text)
`)}
${H.code('bash', '终端 · 运行', `
python3 hello.py
`)}
<p>如果打印出了一句话，恭喜，你已经是一个 AI 应用开发者了。</p>

<h2>逐行拆解</h2>
${H.table(
  ['代码', '作用'],
  [
    ['<code>anthropic.Anthropic()</code>', '创建客户端。它会自动去找认证信息：环境变量里的密钥，或者你用 <code>ant auth login</code> 登录的账号'],
    ['<code>model="claude-opus-5-6"</code>', '模型 ID。写错会得到 <code>NotFoundError</code>。注意 ID 是完整的，不要自己加日期后缀'],
    ['<code>max_tokens=16000</code>', '回答长度的硬上限。太小会把话截断；非流式调用建议 16000 左右'],
    ['<code>messages=[...]</code>', '对话内容。每条有 <code>role</code>（<code>user</code> 或 <code>assistant</code>）和 <code>content</code>'],
    ['<code>response.content</code>', '模型返回的内容块列表。<strong>不要假设它一定是文字</strong>，先判断 <code>block.type</code>'],
  ]
)}

<h2>加上系统提示词</h2>
<p>系统提示词设定模型的角色和规则，对最终用户不可见，是应用里最稳定的那部分。</p>
${H.code('python', 'hello.py · 加系统提示词', `
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    system="你是一个面向小学生的科普老师。回答不超过三句话，多用比喻。",
    messages=[{"role": "user", "content": "什么是大语言模型？"}],
)
`)}

<h2>第一次调用常见的五种报错</h2>
${H.table(
  ['报错', '原因', '怎么办'],
  [
    ['<code>AuthenticationError</code>', '没有认证信息，或密钥无效', '运行 <code>ant auth status</code> 检查；确认环境变量在当前终端生效'],
    ['<code>NotFoundError</code>', '模型 ID 写错了', '对照官方文档的模型列表，别自己拼 ID'],
    ['<code>BadRequestError</code>', '参数不合法', '看报错消息，通常是某个参数该模型不支持'],
    ['<code>RateLimitError</code>', '请求太频繁', '稍等再试；SDK 会自动重试两次'],
    ['<code>APIConnectionError</code>', '网络问题', '检查网络和代理设置'],
  ]
)}
${H.callout('key', '一个习惯', '<p>把完整的报错原文（去掉密钥）贴给 AI，它几乎总能告诉你缺什么。这比自己猜快得多。</p>')}
`,
        terms: [
          { t: 'API', d: '程序之间通信的接口。你的代码通过它调用模型。' },
          { t: 'SDK', d: '官方封装好的工具包，省去你手写 HTTP 请求。' },
          { t: '客户端', d: '代码里负责和模型服务通信的对象。' },
          { t: '系统提示词', d: '设定模型角色和规则的提示词，对最终用户不可见。' },
          { t: 'max_tokens', d: '单次回答的 token 上限，超出会被截断。' },
          { t: '内容块', d: '模型返回内容的基本单位，可能是文字、思考过程或工具调用。' },
        ],
        quiz: [
          {
            q: '为什么遍历 <code>response.content</code> 时要先判断 <code>block.type</code>？',
            opts: [
              '这是多余的',
              '因为 content 是内容块列表，可能包含文字、思考、工具调用等不同类型',
              '为了加快速度',
              '因为返回的一定是空列表',
            ],
            a: 1,
            why: '不同类型的块字段不同，直接取 .text 会在非文字块上报错。',
          },
          {
            q: '模型 ID 写错会得到什么错误？',
            opts: ['AuthenticationError', 'NotFoundError', 'RateLimitError', 'APIConnectionError'],
            a: 1,
            why: '模型不存在对应 404，SDK 映射为 NotFoundError。',
          },
          {
            q: '认证信息最推荐怎么配置？',
            opts: [
              '直接写在代码里',
              '浏览器登录（ant auth login），或把密钥放在环境变量里',
              '写在注释里',
              '放在 Git 仓库里',
            ],
            a: 1,
            why: '浏览器登录不用手动保管密钥；环境变量方案要确保密钥不进代码、不进版本库。',
          },
        ],
        mission: {
          title: '跑通并改造你的第一个程序',
          steps: [
            '运行 hello.py，确认能打印出回答',
            '给它加上一个系统提示词，让回答风格明显不同',
            '故意把模型 ID 写错一次，观察报错长什么样，再改回来',
          ],
          deliverable: '一个能跑的脚本，和你见过的三种报错截图或文字。',
        },
      },
      {
        id: 'p3c2',
        title: '多轮对话与流式输出',
        blurb: '模型不记得任何事——多轮对话是你自己拼出来的。流式输出让回答像打字一样出现。',
        minutes: 16,
        body: `
<h2>多轮对话：自己维护历史</h2>
<p>模型是<strong>无状态</strong>的。它不知道上一句你说了什么，所谓「记得」，是因为你的程序每次都把整段历史重新发过去。</p>
${H.code('python', 'chat.py · 多轮对话', `
import anthropic

client = anthropic.Anthropic()
messages = []          # 完整对话历史
system = "你是一个简洁的编程助手。"

while True:
    user_input = input("你：").strip()
    if user_input in ("", "exit", "quit"):
        break

    messages.append({"role": "user", "content": user_input})

    response = client.messages.create(
        model="claude-opus-5-6",
        max_tokens=16000,
        system=system,
        messages=messages,
    )

    reply = next(b.text for b in response.content if b.type == "text")
    messages.append({"role": "assistant", "content": reply})
    print("AI：", reply)
`)}
<p>关键就两行：把用户输入<strong>追加</strong>到 <code>messages</code>；把模型回答<strong>追加</strong>回去。少了任何一行，对话就断了。</p>
${H.callout('warn', '历史会一直变长', '<p>对话越长，每次调用要处理的输入 token 越多，成本和延迟都跟着涨。真实产品里需要「只保留最近 N 轮」或「把旧对话压成摘要」——第二部分讲过的上下文工程，在这里派上用场。</p>')}

<h2>流式输出：让回答边生成边显示</h2>
<p>不流式时，你要等模型把整段话生成完才能看到。流式则是<strong>生成一点返回一点</strong>，用户看到文字一个个冒出来。</p>
${H.code('python', 'stream.py · 流式输出', `
import anthropic

client = anthropic.Anthropic()

with client.messages.stream(
    model="claude-opus-5-6",
    max_tokens=64000,
    messages=[{"role": "user", "content": "写一个关于像素风的短故事。"}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)      # 边生成边打印

    final = stream.get_final_message()       # 拿完整的最终消息（含用量）

print()
print("输出 token：", final.usage.output_tokens)
`)}
<p>注意 <code>flush=True</code>：不加的话，Python 会把文字攒在缓冲区里，你还是看不到「打字效果」。</p>

<h2>什么时候用流式</h2>
${H.table(
  ['情况', '建议'],
  [
    ['对话界面、命令行工具', '用流式，体验好得多'],
    ['输入或输出很长、<code>max_tokens</code> 很大', '用流式，避免请求超时'],
    ['后台批处理，只需要最终结果', '可以不用流式'],
    ['输出很长但用户不在等', '用流式 + <code>get_final_message()</code>，兼顾超时保护'],
  ]
)}
<p>经验法则：<strong>拿不准就用流式</strong>，再用 <code>get_final_message()</code> 取完整结果。</p>

<h2>费用怎么算</h2>
<p>每次调用都按 token 计费，<strong>输入和输出分开计价</strong>，输出通常贵好几倍：</p>
${H.table(
  ['模型', '输入（每百万 token）', '输出（每百万 token）', '缓存读取'],
  [
    ['Claude Opus 5.6', '$4.00', '$20.00', '$0.20'],
    ['Claude Sonnet 5.6', '$2.00', '$10.00', '$0.10'],
    ['Claude Haiku 5.5', '$0.10', '$0.50', '按输入价 10% 估算'],
  ]
)}
<p>价格会变，以官方定价页为准。Haiku 5.5 的价格按提示词长度分档：100K token 以内是上表的价格，超过后是 $0.50 / $2.50。</p>
<p>用量在 <code>response.usage</code> 里，<strong>每次调用都记下来</strong>，这样月底账单来的时候你不会惊讶。</p>
`,
        terms: [
          { t: '无状态', d: '模型不保存任何历史，每次调用都是独立的。' },
          { t: '对话历史', d: '程序维护的 messages 列表，每次调用都完整发给模型。' },
          { t: '流式输出', d: '边生成边返回，回答像打字一样逐块出现。' },
          { t: 'flush', d: '强制把缓冲区里的内容立刻输出，不等凑满。' },
          { t: 'usage', d: '每次调用返回的 token 用量统计。' },
        ],
        quiz: [
          {
            q: '多轮对话里，模型「记得」之前说过的话，是因为？',
            opts: [
              '模型内部有记忆模块',
              '程序每次都把完整的对话历史重新发给它',
              '服务端帮你存了账号级的记忆',
              '系统提示词里自动记录了',
            ],
            a: 1,
            why: '模型无状态。历史是客户端维护并每次重发的。',
          },
          {
            q: '流式输出时为什么要加 <code>flush=True</code>？',
            opts: [
              '否则会报错',
              '否则文字会被攒在缓冲区里，看不到边生成边显示的效果',
              '为了省 token',
              '为了加快模型速度',
            ],
            a: 1,
            why: '标准输出默认带缓冲；flush 强制立即输出。',
          },
          {
            q: '关于费用，下面哪句是对的？',
            opts: [
              '只按输出计费',
              '输入和输出分开计价，输出通常贵好几倍',
              '按调用次数计费',
              '按等待时间计费',
            ],
            a: 1,
            why: '计费单位是 token，输入输出单价不同；多轮对话因为重发历史，输入会越来越多。',
          },
        ],
        mission: {
          title: '做一个能记住名字的对话程序',
          steps: [
            '把 chat.py 跑起来，先告诉它你的名字，再问「我叫什么」',
            '把程序改成流式输出',
            '打印每一轮之后的累计 token 用量，观察它怎么增长',
          ],
          deliverable: '一个流式对话脚本，加一句观察：第 10 轮的输入 token 是第 1 轮的多少倍？',
        },
      },
      {
        id: 'p3c3',
        title: '参数详解与错误处理',
        blurb: 'max_tokens、effort、思考、stop_reason、超时重试。以及怎么把错误处理得像个生产程序。',
        minutes: 16,
        body: `
<h2>常用参数一览</h2>
${H.table(
  ['参数', '作用', '建议'],
  [
    ['<code>model</code>', '用哪个模型', '默认 <code>claude-opus-5-6</code>；简单高频任务考虑更便宜的'],
    ['<code>max_tokens</code>', '回答长度硬上限', '非流式约 16000；流式约 64000。太小会把话截断'],
    ['<code>system</code>', '系统提示词', '放稳定的角色和规则'],
    ['<code>messages</code>', '对话历史', '必须以 <code>user</code> 开头'],
    ['<code>output_config</code>', '输出配置，如 <code>effort</code>', 'Claude Opus 5.6 上默认 <code>medium</code>，建议显式设置'],
    ['<code>thinking</code>', '思考配置', '新模型默认开启自适应思考，一般不用管'],
  ]
)}

<h2>思考与 effort</h2>
<p>新一代模型的思考是<strong>自适应</strong>的：模型自己决定要不要想、想多久。你能控制的是深度：</p>
${H.code('python', '思考配置', `
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    output_config={"effort": "high"},     # low | medium | high | xhigh | max
    messages=[{"role": "user", "content": "分析这份合同里的三处风险。"}],
)
`)}
<ul>
  <li><strong>不要</strong>再传 <code>thinking={"type": "enabled", "budget_tokens": N}</code>——在新模型上会直接报错。</li>
  <li>Claude Opus 5.6、Sonnet 5.6 上<strong>不能关闭思考</strong>，想省钱就降低 effort。</li>
  <li><strong>不要</strong>传 <code>temperature</code>、<code>top_p</code>、<code>top_k</code>，新模型已移除这些参数。</li>
</ul>

<h2>stop_reason：模型为什么停下来</h2>
<p>用结果之前，<strong>先看 <code>stop_reason</code></strong>。它告诉你这次回答是否完整。</p>
${H.table(
  ['值', '含义', '怎么办'],
  [
    ['<code>end_turn</code>', '正常说完', '正常使用'],
    ['<code>max_tokens</code>', '撞到长度上限，被截断', '加大 <code>max_tokens</code>，或改用流式'],
    ['<code>stop_sequence</code>', '撞到你设定的停止词', '正常现象'],
    ['<code>tool_use</code>', '模型想调用工具', '执行工具，把结果发回去（第五部分）'],
    ['<code>refusal</code>', '安全分类器拒绝了请求', '不要当作正常回答；提示用户换种问法'],
    ['<code>schema_enforcement_failed</code>', '结构化输出没能匹配 schema', '丢弃这次结果，重试'],
    ['<code>pause_turn</code>', '长任务暂停，可以续跑', '把这一轮原样发回去继续'],
  ]
)}

<h2>错误处理：按类型分开处理</h2>
<p>不要用一个笼统的 <code>except Exception</code> 把所有错误吞掉。不同错误对应不同的处理方式：</p>
${H.code('python', 'errors.py · 错误处理链', `
import anthropic

client = anthropic.Anthropic()

try:
    response = client.messages.create(
        model="claude-opus-5-6",
        max_tokens=16000,
        messages=[{"role": "user", "content": "你好"}],
    )
except anthropic.AuthenticationError:
    print("认证失败：请检查登录状态或 API 密钥")
except anthropic.PermissionDeniedError:
    print("当前账号没有权限使用这个模型")
except anthropic.NotFoundError:
    print("模型或接口不存在：检查模型 ID")
except anthropic.BadRequestError as e:
    print(f"请求参数有问题：{e.message}")
except anthropic.RateLimitError:
    print("请求太频繁：稍后再试")
except anthropic.APIStatusError as e:
    print(f"服务出错（{e.status_code}）：稍后重试")
except anthropic.APIConnectionError:
    print("网络连接失败：检查网络")
`)}
<p>顺序很重要：<strong>从最具体的异常写到最宽泛的</strong>，否则具体的会被宽泛的提前接住。</p>

<h2>超时与重试</h2>
<p>SDK 已经内置了重试（默认 2 次）和超时（默认 10 分钟），<strong>不要自己再写一层重试循环</strong>。需要调整时：</p>
${H.code('python', '超时与重试', `
# 整个客户端
client = anthropic.Anthropic(timeout=30.0)

# 只对这一次调用
response = client.with_options(timeout=5.0, max_retries=5).messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    messages=[{"role": "user", "content": "你好"}],
)
`)}

<h2>五个常见坑</h2>
<ol>
  <li>把密钥写进代码里。<strong>用环境变量</strong>。</li>
  <li><code>max_tokens</code> 给得太小，回答被截断还以为模型「话少」。</li>
  <li>不检查 <code>stop_reason</code>，把被截断或被拒绝的回答当成完整的。</li>
  <li>自己写重试循环，和 SDK 的重试叠在一起，请求量翻倍。</li>
  <li>输入太长时<strong>悄悄截断</strong>。正确做法是告诉用户内容超长，让用户决定怎么处理。</li>
</ol>
`,
        terms: [
          { t: 'stop_reason', d: '模型停止生成的原因，使用结果前必须检查。' },
          { t: 'effort', d: '控制思考深度和 token 消耗的档位。' },
          { t: '自适应思考', d: '模型自己决定是否思考以及思考多久，无需手动开。' },
          { t: '限流', d: '服务对请求频率的限制，超出会返回 429。' },
          { t: '超时', d: '等待响应的最长时间，超过就放弃。' },
          { t: '重试', d: '请求失败后自动再试。SDK 已内置，不要重复实现。' },
        ],
        quiz: [
          {
            q: '拿到响应后，为什么要先看 <code>stop_reason</code>？',
            opts: [
              '为了省流量',
              '它告诉你回答是否完整（正常结束、被截断、被拒绝、要调工具）',
              '它是模型版本号',
              '不看也没关系',
            ],
            a: 1,
            why: '被截断或被拒绝的回答不是有效结果，直接使用会出问题。',
          },
          {
            q: '在 Claude Opus 5.6 上，下面哪个参数会直接报错？',
            opts: ['max_tokens', 'temperature', 'system', 'messages'],
            a: 1,
            why: '新一代模型移除了 temperature / top_p / top_k；想控制成本请调 effort。',
          },
          {
            q: '关于重试，正确做法是？',
            opts: [
              '自己写 while 循环重试',
              '依赖 SDK 内置的重试，需要时用 max_retries 调整',
              '永远不重试',
              '重试 100 次',
            ],
            a: 1,
            why: 'SDK 已内置重试；自己再套一层会让请求量成倍增加。',
          },
        ],
        mission: {
          title: '给你的程序加上错误处理',
          steps: [
            '给上一关的对话程序加上完整的错误处理链',
            '把 max_tokens 改成 10，观察回答被截断时的 stop_reason',
            '把同一个异常写两遍（一次具体、一次宽泛），观察顺序写反的后果',
          ],
          deliverable: '一份带错误处理的脚本，加一句「为什么具体的异常要写在前面」。',
        },
      },
      {
        id: 'p3c4',
        title: '提示词缓存与成本控制',
        blurb: '缓存怎么工作、为什么可能悄悄失效，以及省钱的正确顺序。',
        minutes: 15,
        widget: 'cost-calc',
        body: `
<h2>钱花在哪</h2>
<p>每次调用的费用 = <strong>输入 token × 输入价 + 输出 token × 输出价</strong>。输入包括系统提示词、工具定义、参考资料和全部对话历史——它们<strong>每次都要重新计费</strong>。</p>
<p>所以多轮对话和带长系统提示词的应用，成本大头往往不是输出，而是<strong>重复的输入</strong>。</p>

<h2>提示词缓存</h2>
<p>缓存的思路很简单：<strong>相同的前缀只算一次钱</strong>。第一次调用把前缀写进缓存，之后命中缓存的部分按很低的「缓存读取价」计费。</p>
${H.code('python', '缓存 · 最简单的写法', `
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    cache_control={"type": "ephemeral"},   # 自动缓存最后一个可缓存的块
    system=LONG_DOCUMENT,                  # 一大段不变的参考文档
    messages=[{"role": "user", "content": "总结第 3 节的要点"}],
)

print(response.usage.cache_creation_input_tokens)  # 写入缓存的 token（5 分钟有效期约 1.25 倍价）
print(response.usage.cache_read_input_tokens)      # 从缓存读取的 token（Opus 5.6 约 0.05 倍价）
print(response.usage.input_tokens)                 # 未缓存的输入（全价）
`)}
<p>写法很简单，但<strong>生效的前提</strong>是前缀一字不差。</p>

<h2>缓存失效的常见原因</h2>
${H.table(
  ['原因', '例子', '修法'],
  [
    ['前缀里有会变的东西', '系统提示词里插了当前时间、随机数、请求 ID', '把这些挪到后面，或干脆去掉'],
    ['工具列表变了', '每次按需拼工具，顺序还不固定', '固定工具顺序，稳定的放前面'],
    ['JSON 序列化不稳定', '字典键顺序随机', '序列化时固定键顺序'],
    ['前缀太短', '低于最小可缓存长度（当前主流模型是 512 token，老模型最高 4096）', '短前缀本来也不值得缓存'],
  ]
)}
<p>验证方法很简单：<strong>连续发两次相同前缀的请求，看第二次的 <code>cache_read_input_tokens</code> 是不是大于 0</strong>。如果一直是 0，说明有东西在悄悄破坏前缀，或者前缀太短根本没被缓存。</p>

<h2>省钱的正确顺序</h2>
<ol>
  <li><strong>先开缓存</strong>：只要有重复的前缀，这是纯赚。</li>
  <li><strong>选对模型和 effort</strong>：简单任务用小模型、低 effort，效果可能一样好。</li>
  <li><strong>减少无效输入</strong>：不相关的历史、无用的工具定义、塞进来的噪声资料，全部清掉。</li>
  <li><strong>控制输出</strong>：在提示词里说清长度要求。</li>
  <li><strong>批处理</strong>：不赶时间的任务用批量接口（Batch），通常半价。</li>
  <li><strong>模型路由</strong>：最后才考虑——简单请求走便宜模型，难的走强模型。</li>
</ol>
${H.callout('warn', '先量再改', '<p>优化之前先记录基线：每次调用的输入/输出/缓存 token 和费用。没有数字，你不知道改完是省了还是贵了。</p>')}

<h2>用下面的计算器算一笔账</h2>
<p>填入你的任务规模，看看缓存和模型选择各能省多少。试试把模型从 Opus 换成 Haiku，再把命中率拉到 0，对比数字。</p>
`,
        terms: [
          { t: '提示词缓存', d: '对相同的前缀只计一次费，命中部分按很低的缓存读取价计。' },
          { t: '前缀匹配', d: '缓存按开头部分逐字匹配，任何一处变化都会让后面的全部失效。' },
          { t: '缓存写入', d: '第一次把前缀存进缓存，价格略高于普通输入。' },
          { t: '缓存读取', d: '命中缓存的部分，价格远低于普通输入（Opus 5.6 / Sonnet 5.6 约为 5%）。' },
          { t: '批处理', d: '把不赶时间的请求打包异步处理，通常半价。' },
          { t: '模型路由', d: '按难度把请求分给不同价位的模型。' },
        ],
        quiz: [
          {
            q: '缓存没生效，最常见的原因是？',
            opts: [
              '模型不支持',
              '前缀里有会变的内容，比如当前时间或随机 ID',
              '调用次数太少',
              '输出太长',
            ],
            a: 1,
            why: '缓存按前缀逐字匹配，前面任何一处变化都会让后面的全部失效。',
          },
          {
            q: '怎么确认缓存真的生效了？',
            opts: [
              '看响应里有没有 success',
              '连续发两次相同前缀的请求，看第二次的 cache_read_input_tokens 是否大于 0',
              '看账单',
              '看响应速度',
            ],
            a: 1,
            why: '用量字段是最直接的证据。',
          },
          {
            q: '下面哪个顺序更合理？',
            opts: [
              '先做模型路由，再考虑缓存',
              '先开缓存、选对模型和 effort、减少无效输入，最后才考虑路由',
              '先控制输出长度',
              '一上来就换成最便宜的模型',
            ],
            a: 1,
            why: '缓存和选型是纯收益；路由会引入复杂度，应该放在最后。',
          },
        ],
        mission: {
          title: '做一次成本对比',
          steps: [
            '在计算器里用「小团队产品」预设，记下每月费用',
            '把模型换成 Haiku 5.5，记下费用',
            '把命中率从 70% 拉到 0，对比差值，并判断这笔钱省下来值不值（用你自己的样例测一下质量）',
          ],
          deliverable: '三组数字，加一句结论：你会选哪个方案，为什么。',
        },
      },
      {
        id: 'p3c5',
        title: '综合实战：一个命令行摘要工具',
        blurb: '把前面学的全部串起来——流式、错误处理、用量统计、超长保护——做成一个真能用的工具。',
        minutes: 25,
        body: `
<h2>目标</h2>
<p>做一个命令行工具：<code>python summarize.py 某文件.txt</code>，它读入文件，流式输出三句话摘要，并打印 token 用量。</p>
<p>它用到前面所有知识点：SDK 客户端、系统提示词、流式输出、effort、错误处理、用量统计、输入超长保护。</p>

<h2>完整代码</h2>
${H.code('python', 'summarize.py', `
import sys
from pathlib import Path

import anthropic

MODEL = "claude-opus-5-6"
MAX_CHARS = 300_000        # 约 10–15 万 token，超过就拒绝而不是截断

SYSTEM = """你是一个技术文档编辑。
任务：把用户给的文档压缩成摘要。
输出格式：
  - 第一行：一句话说明文档讲了什么
  - 之后：三条要点，每条一行，以「- 」开头，不超过 25 字
约束：
  - 只使用文档里的信息
  - 文档没写的不确定内容不要补充
  - 不加开场白和结束语
"""


def summarize(text: str) -> None:
    client = anthropic.Anthropic()

    with client.messages.stream(
        model=MODEL,
        max_tokens=16000,
        system=SYSTEM,
        output_config={"effort": "low"},      # 摘要任务不需要深度思考
        messages=[{"role": "user", "content": text}],
    ) as stream:
        for chunk in stream.text_stream:
            print(chunk, end="", flush=True)
        message = stream.get_final_message()

    print()
    if message.stop_reason != "end_turn":
        print(f"[注意] 回答没有正常结束：{message.stop_reason}")

    u = message.usage
    print(f"[输入 {u.input_tokens} token | 输出 {u.output_tokens} token | 缓存命中 {u.cache_read_input_tokens}]")


def main() -> None:
    if len(sys.argv) != 2:
        print("用法：python summarize.py <文件路径>")
        sys.exit(1)

    path = Path(sys.argv[1])
    text = path.read_text(encoding="utf-8")

    # 不要悄悄截断：超长就明确告诉用户
    if len(text) > MAX_CHARS:
        print(f"文件过长（{len(text)} 字符），上限 {MAX_CHARS}。请先拆分，或改用带检索的方案。")
        sys.exit(1)

    try:
        summarize(text)
    except anthropic.AuthenticationError:
        print("认证失败：请先运行 ant auth login，或检查 ANTHROPIC_API_KEY。")
        sys.exit(1)
    except anthropic.RateLimitError:
        print("请求太频繁，请稍后再试。")
        sys.exit(1)
    except anthropic.APIStatusError as e:
        print(f"服务出错（{e.status_code}）：{e.message}")
        sys.exit(1)
    except anthropic.APIConnectionError:
        print("网络连接失败。")
        sys.exit(1)


if __name__ == "__main__":
    main()
`)}

<h2>看看它做对了什么</h2>
${H.table(
  ['做法', '为什么'],
  [
    ['系统提示词里写清格式和约束', '输出稳定，可以直接读；「不确定的不补充」减少幻觉'],
    ['<code>effort="low"</code>', '摘要是简单任务，低档位省钱省时间'],
    ['流式 + <code>flush</code>', '长文档摘要要等几秒，边生成边显示体验好'],
    ['检查 <code>stop_reason</code>', '被截断时明确提示，而不是当成完整摘要'],
    ['打印 <code>usage</code>', '每次运行都看得见花了多少 token'],
    ['超长就拒绝，不截断', '悄悄截断会得到「看起来正常但漏了一半」的摘要'],
    ['错误分类处理', '用户知道该做什么（登录 / 等一会儿 / 查网络）'],
  ]
)}

<h2>可以继续加的功能</h2>
<ol>
  <li><strong>批量模式</strong>：传入一个文件夹，对每个文件生成摘要并写成 Markdown。</li>
  <li><strong>缓存</strong>：系统提示词固定，可以用 <code>cache_control</code> 降低成本。</li>
  <li><strong>多轮追问</strong>：摘要之后进入交互模式，可以继续问「第 3 节讲了什么」。</li>
  <li><strong>结构化输出</strong>：把摘要改成 JSON（标题、要点列表、适合谁读），方便接入其他程序。</li>
  <li><strong>换模型</strong>：加一个 <code>--model</code> 参数，方便对比不同模型的效果和成本。</li>
</ol>

<h2>下一步做什么</h2>
<p>到这里，你已经能独立写出一个调用模型的程序。接下来两条路：</p>
<ul>
  <li><strong>给它加上「知识」</strong>：让它能回答你私有文档的问题 → 第四部分 RAG。</li>
  <li><strong>给它加上「手脚」</strong>：让它能调用工具、自己完成任务 → 第五部分 智能体。</li>
</ul>
`,
        terms: [
          { t: '命令行工具', d: '在终端里通过命令运行的程序。' },
          { t: '输入保护', d: '输入超长时明确拒绝或提示，而不是悄悄截断。' },
          { t: '优雅降级', d: '出错时给出有用的提示，而不是崩溃或静默失败。' },
          { t: '批量处理', d: '对一批输入自动重复执行同一个任务。' },
        ],
        quiz: [
          {
            q: '文件太长时，为什么不该悄悄截断？',
            opts: [
              '会报错',
              '用户会得到一个「看起来正常但漏了一半」的摘要，而且不知道',
              '截断会更贵',
              '模型会拒绝',
            ],
            a: 1,
            why: '静默失败最危险：结果看起来正常，错误却藏在里面。明确拒绝让用户自己决定怎么处理。',
          },
          {
            q: '摘要任务为什么用 <code>effort="low"</code>？',
            opts: [
              '因为 low 质量更好',
              '摘要属于简单任务，低档位省钱省时间',
              '因为 high 会报错',
              '只是习惯',
            ],
            a: 1,
            why: 'effort 是成本和质量的杠杆；简单任务不需要深度思考。',
          },
          {
            q: '程序里为什么要打印 <code>usage</code>？',
            opts: [
              '为了好看',
              '让每次运行都看得见 token 用量，成本可追踪',
              '模型要求',
              '为了调试网络',
            ],
            a: 1,
            why: '先量再优化；没有用量数据就无法判断成本变化。',
          },
        ],
        mission: {
          title: '把它变成你自己的工具',
          steps: [
            '把 summarize.py 跑通，对一份真实文档生成摘要',
            '从「可以继续加的功能」里选两项实现（推荐：多轮追问和换模型）',
            '用它处理 5 份不同的文档，检查格式是否稳定；不稳定就回去改系统提示词',
          ],
          deliverable: '一个你愿意每天用的命令行工具。',
        },
      },
    ],
  });
})();
