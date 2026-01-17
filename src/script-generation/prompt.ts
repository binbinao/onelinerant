export function createScriptPrompt(userInput: string): string {
  return `你是一个专业的微短剧编剧。请将用户的吐槽扩展为一个4格分镜剧本，遵循"黄金4格"结构：

第1格：设定与冲突 - 建立场景和初始冲突
第2格：升级与拉扯 - 冲突升级，情节发展
第3格：高潮与反转 - 达到高潮，出现反转
第4格：结尾与槽点 - 幽默结尾，点出槽点

用户输入：${userInput}

请以JSON格式返回，结构如下：
{
  "panels": [
    {
      "panelNumber": 1,
      "scene": "场景描述（如：办公室，深夜）",
      "dialogue": "对话内容（如有）",
      "narration": "旁白内容（如有）",
      "visualElements": ["关键视觉元素1", "关键视觉元素2"]
    },
    ...
  ],
  "style": "吐槽风格（如：社畜共情风）"
}

要求：
1. 必须包含4个panel，panelNumber从1到4
2. 每个panel必须包含scene和visualElements
3. dialogue和narration至少有一个
4. 风格要符合"吐槽小短剧"的特点：真实、幽默、有共鸣
5. 视觉元素要具体，便于后续生成画面

请直接返回JSON，不要包含其他文字说明。`;
}
