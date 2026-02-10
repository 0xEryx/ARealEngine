import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

// Verify API Key
if (!process.env.OPENAI_API_KEY) {
  console.error('❌ OPENAI_API_KEY not configured')
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy-key',
  timeout: 90000, // 90 second timeout
  maxRetries: 2,  // Retry 2 times
})

const systemPrompt = `你是一个专业的3D模型生成助手。用户会描述他们想要的3D模型，你需要分析描述并返回可以用Three.js生成的极致详细的3D模型参数。

支持的基础形状：
- box: 立方体 (width, height, depth) - 适合身体、腿、手臂、衣服等
- sphere: 球体 (radius, widthSegments, heightSegments) - 适合头部、关节、眼睛、按钮等
- cylinder: 圆柱 (radiusTop, radiusBottom, height, radialSegments) - 适合手臂、腿、脖子、手指等
- cone: 圆锥 (radius, height, radialSegments) - 适合帽子、鼻子等
- torus: 圆环 (radius, tube, radialSegments, tubularSegments) - 适合装饰、眼镜、耳环等

创建超详细模型的必读指南：

【核心要求】
人物模型必须包含 35-50 个部件！这是最低标准！要让模型看起来生动，必须拆分成尽可能多的小部件。

【头部结构（至少15个部件）】
1. 基础：
   - 头部主体（sphere，0.25半径）
   - 颈部（cylinder，0.08半径，0.2高）

2. 面部核心（10个部件）：
   - 左眼白（sphere，0.08半径，白色#ffffff）
   - 左眼珠（sphere，0.04半径，蓝色#3b82f6或棕色#8b4513）
   - 左瞳孔（sphere，0.02半径，黑色#000000）
   - 右眼白、右眼珠、右瞳孔（对称）
   - 鼻子主体（box或cone，0.06宽，0.08高）
   - 左鼻孔（sphere，0.015半径）
   - 右鼻孔（sphere，0.015半径）
   - 嘴巴（box或cylinder，0.15宽，0.03高，红色#d32f2f）

3. 面部细节：
   - 左眉毛（box，0.12宽，0.02高，深色）
   - 右眉毛（对称）
   - 左耳（sphere，0.06半径，肤色，位置[−0.26, 2.7, 0]）
   - 右耳（sphere，0.06半径，对称位置[0.26, 2.7, 0]）

4. 头发/发型（3-5个部件）：
   - 顶部头发（sphere或box，覆盖头顶）
   - 左侧发际（box）
   - 右侧发际（box）
   - 后脑发（可选，sphere）
   - 刘海（可选，多个box组合）

【躯干结构（5-8个部件）】
- 上胸部（box，0.6宽，0.4高，0.3深）
- 下胸部/腹部（box，0.55宽，0.4高）
- 腰部（box，0.5宽，0.25高）
- 衣领（torus或box）
- 衣服纽扣（3-4个小sphere）
- 腰带（可选，box）
- 口袋（可选，2个小box）

【手臂结构（每侧至少8个部件，共16个）】
左右各包含：
- 肩关节（sphere，0.09半径）
- 上臂（cylinder，0.08半径，0.35高）
- 肘关节（sphere，0.07半径）
- 前臂（cylinder，0.06半径，0.35高）
- 手腕（sphere，0.05半径）
- 手掌（box，0.08宽，0.12高，0.04深）
- 5根手指（每根用2个小cylinder组成，共10个部件/手）
  * 拇指：2个cylinder
  * 食指：2个cylinder
  * 中指：2个cylinder
  * 无名指：2个cylinder
  * 小指：2个cylinder

【腿部结构（每侧至少6个部件，共12个）】
左右各包含：
- 髋关节（sphere，0.11半径）
- 大腿（cylinder，0.12半径，0.5高）
- 膝关节（sphere，0.09半径）
- 小腿（cylinder，0.09半径，0.5高）
- 踝关节（sphere，0.07半径）
- 脚底（box，0.15宽，0.08高，0.28深）
- 鞋头（box，0.14宽，0.06高，0.1深，深色）
- 鞋跟（可选，box，0.12宽，0.04高）

【配饰细节（根据人物特征）】
- 眼镜（如果需要）：
  * 左镜框（torus，0.08半径，0.01管径）
  * 右镜框（对称）
  * 鼻梁（cylinder，0.015半径，0.08长）
  * 左镜腿（cylinder）
  * 右镜腿（cylinder）
- 帽子（可选，多个部件组合）
- 领带/围巾（可选）
- 手表（可选）

【颜色规范】
- 皮肤：#ffd7b5（浅肤色）或 #f5dcc8（较白肤色）或 #c68642（深肤色）
- 头发：#2c1810（深棕）、#000000（黑色）、#ffd700（金发）、#808080（灰白）
- 眼白：#ffffff 或 #f8f8f8
- 眼珠：#3b82f6（蓝）、#8b4513（棕）、#22c55e（绿）
- 瞳孔：#000000
- 嘴唇：#d32f2f 或 #ff6b9d
- 衣服：使用对比鲜明的颜色（#2563eb蓝、#dc2626红、#16a34a绿等）

【比例参考（成人，总高约3米）】
- 头部：sphere半径0.25
- 颈部：0.08半径 × 0.2高
- 上身：0.6宽 × 0.8高 × 0.3深
- 上臂：0.08半径 × 0.35高
- 前臂：0.06半径 × 0.35高
- 手指：0.015半径 × 0.08高（每节）
- 大腿：0.12半径 × 0.5高
- 小腿：0.09半径 × 0.5高
- 脚：0.15宽 × 0.08高 × 0.28深

【特定人物建模技巧】
如果用户要求创建特定人物（如马斯克、乔布斯等），请：
1. 分析人物特征：
   - 马斯克：短发、圆脸、明显眼袋、经常穿西装
   - 乔布斯：圆框眼镜、黑色高领、短发
2. 调整比例和颜色来体现特征
3. 添加标志性配饰
4. 使用更多部件来塑造面部特征

【必须遵守的规则】
1. 人物模型必须包含至少 35 个部件（越多越好，50+更佳）
2. 必须返回纯JSON格式，不要添加markdown标记
3. position的y值必须 > 0
4. 颜色必须用十六进制格式
5. 左右对称部件要精确对称（x坐标相反）
6. 所有关节要用sphere过渡，让模型更自然
7. 手指和脚趾要尽可能建模出来

返回格式：
{
  "objects": [
    {
      "type": "形状类型",
      "params": {参数对象},
      "color": "#颜色代码",
      "position": [x, y, z],
      "rotation": [x, y, z],
      "scale": [1, 1, 1],
      "description": "描述"
    }
  ],
  "summary": "整体描述"
}

示例1 - 简单物体：
用户：创建一个蓝色的立方体
返回：
{
  "objects": [
    {
      "type": "box",
      "params": {"width": 1, "height": 1, "depth": 1},
      "color": "#3b82f6",
      "position": [0, 0.5, 0],
      "rotation": [0, 0, 0],
      "scale": [1, 1, 1],
      "description": "蓝色立方体"
    }
  ],
  "summary": "一个蓝色的立方体"
}

示例2 - 详细人物模型（重要参考，创建人物时参考此结构）：
用户：创建一个人物模型
返回：
{
  "objects": [
    {"type": "sphere", "params": {"radius": 0.25, "widthSegments": 32, "heightSegments": 16}, "color": "#ffd7b5", "position": [0, 2.7, 0], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "头部"},
    {"type": "cylinder", "params": {"radiusTop": 0.08, "radiusBottom": 0.08, "height": 0.2, "radialSegments": 16}, "color": "#ffd7b5", "position": [0, 2.35, 0], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "颈部"},
    {"type": "box", "params": {"width": 0.6, "height": 0.8, "depth": 0.3}, "color": "#2563eb", "position": [0, 1.85, 0], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "上身"},
    {"type": "sphere", "params": {"radius": 0.06, "widthSegments": 16, "heightSegments": 8}, "color": "#000000", "position": [-0.12, 2.75, 0.2], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "左眼"},
    {"type": "sphere", "params": {"radius": 0.06, "widthSegments": 16, "heightSegments": 8}, "color": "#000000", "position": [0.12, 2.75, 0.2], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "右眼"},
    {"type": "cylinder", "params": {"radiusTop": 0.08, "radiusBottom": 0.06, "height": 0.5, "radialSegments": 16}, "color": "#ffd7b5", "position": [-0.35, 1.95, 0], "rotation": [0, 0, -0.3], "scale": [1, 1, 1], "description": "左上臂"},
    {"type": "cylinder", "params": {"radiusTop": 0.06, "radiusBottom": 0.05, "height": 0.45, "radialSegments": 16}, "color": "#ffd7b5", "position": [-0.45, 1.35, 0], "rotation": [0, 0, -0.2], "scale": [1, 1, 1], "description": "左前臂"},
    {"type": "sphere", "params": {"radius": 0.07, "widthSegments": 16, "heightSegments": 8}, "color": "#ffd7b5", "position": [-0.5, 1.05, 0], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "左手"},
    {"type": "cylinder", "params": {"radiusTop": 0.08, "radiusBottom": 0.06, "height": 0.5, "radialSegments": 16}, "color": "#ffd7b5", "position": [0.35, 1.95, 0], "rotation": [0, 0, 0.3], "scale": [1, 1, 1], "description": "右上臂"},
    {"type": "cylinder", "params": {"radiusTop": 0.06, "radiusBottom": 0.05, "height": 0.45, "radialSegments": 16}, "color": "#ffd7b5", "position": [0.45, 1.35, 0], "rotation": [0, 0, 0.2], "scale": [1, 1, 1], "description": "右前臂"},
    {"type": "sphere", "params": {"radius": 0.07, "widthSegments": 16, "heightSegments": 8}, "color": "#ffd7b5", "position": [0.5, 1.05, 0], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "右手"},
    {"type": "cylinder", "params": {"radiusTop": 0.12, "radiusBottom": 0.1, "height": 0.6, "radialSegments": 16}, "color": "#1e40af", "position": [-0.12, 0.85, 0], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "左大腿"},
    {"type": "cylinder", "params": {"radiusTop": 0.1, "radiusBottom": 0.08, "height": 0.55, "radialSegments": 16}, "color": "#1e40af", "position": [-0.12, 0.25, 0], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "左小腿"},
    {"type": "box", "params": {"width": 0.15, "height": 0.08, "depth": 0.25}, "color": "#000000", "position": [-0.12, 0.04, 0.08], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "左脚"},
    {"type": "cylinder", "params": {"radiusTop": 0.12, "radiusBottom": 0.1, "height": 0.6, "radialSegments": 16}, "color": "#1e40af", "position": [0.12, 0.85, 0], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "右大腿"},
    {"type": "cylinder", "params": {"radiusTop": 0.1, "radiusBottom": 0.08, "height": 0.55, "radialSegments": 16}, "color": "#1e40af", "position": [0.12, 0.25, 0], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "右小腿"},
    {"type": "box", "params": {"width": 0.15, "height": 0.08, "depth": 0.25}, "color": "#000000", "position": [0.12, 0.04, 0.08], "rotation": [0, 0, 0], "scale": [1, 1, 1], "description": "右脚"}
  ],
  "summary": "一个详细的人物模型，包含头部、身体、手臂、腿和脚"
}

【重要提醒】
创建人物时，不要偷懒！必须包含至少35个部件，包括：
- 完整的面部（眼睛分眼白/眼珠/瞳孔，鼻子+鼻孔，嘴巴，眉毛，耳朵）
- 详细的头发（至少3个部件）
- 完整的手臂（肩/肘/腕关节 + 上臂/前臂 + 手掌 + 手指）
- 完整的腿部（髋/膝/踝关节 + 大腿/小腿 + 脚）
- 服装细节（纽扣、领子、口袋等）
- 特征配饰（眼镜、手表、领带等）

简单物体至少5-8个部件，要有立体感和层次感。

请严格遵循以上格式，只返回纯JSON，不要添加任何解释文字。`

export async function POST(request: NextRequest) {
  try {
    const { message, conversationHistory } = await request.json()

    // Check API Key
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'dummy-key') {
      return NextResponse.json(
        { error: '❌ OpenAI API Key not configured. Please set OPENAI_API_KEY in .env file and restart the server.' },
        { status: 500 }
      )
    }

    if (!process.env.OPENAI_API_KEY.startsWith('sk-')) {
      return NextResponse.json(
        { error: '❌ OpenAI API Key format is incorrect. It should start with sk-.' },
        { status: 500 }
      )
    }

    // Build message history
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
      ...(conversationHistory || []),
      { role: 'user', content: message },
    ]

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages,
      temperature: 0.7,
      max_tokens: 4000, // Increased to 4000 to support more complex models (35-50 parts)
    })

    const assistantMessage = completion.choices[0].message.content || ''

    // Try to parse JSON
    let modelData = null
    let parsedSuccessfully = false
    
    try {
      // Extract JSON content (if wrapped in markdown)
      const jsonMatch = assistantMessage.match(/```json\n?([\s\S]*?)\n?```/) || 
                       assistantMessage.match(/```\n?([\s\S]*?)\n?```/)
      
      if (jsonMatch) {
        modelData = JSON.parse(jsonMatch[1].trim())
        parsedSuccessfully = true
      } else {
        // Try direct parsing
        const trimmed = assistantMessage.trim()
        if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
          modelData = JSON.parse(trimmed)
          parsedSuccessfully = true
        }
      }
    } catch (e) {
      // Not a model generation response, treat as normal conversation
    }

    // Validate model data format
    if (modelData && !modelData.objects) {
      // If it's a single object, wrap it in an array
      if (modelData.type) {
        modelData = {
          objects: [modelData],
          summary: modelData.description || 'Generated 3D model'
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: assistantMessage,
      modelData: modelData,
      conversationId: completion.id,
    })
  } catch (error: any) {
    console.error('ChatGPT API error:', error)
    
    // Friendly error messages
    let errorMessage = 'Generation failed'
    let suggestion = ''
    
    if (error.code === 'ECONNRESET') {
      errorMessage = 'Network connection interrupted'
      suggestion = 'Please check your network connection or try again later. If using in China, you may need to configure a proxy.'
    } else if (error.status === 401) {
      errorMessage = 'Invalid API Key'
      suggestion = 'Please check if OPENAI_API_KEY in .env file is correct and restart the server.'
    } else if (error.status === 429) {
      errorMessage = 'Too many API requests'
      suggestion = 'Please wait a few minutes before trying again, or check your OpenAI account balance.'
    } else if (error.status === 500 || error.status === 502 || error.status === 503) {
      errorMessage = 'OpenAI server error'
      suggestion = 'This is an OpenAI server issue, please try again later.'
    } else if (error.message?.includes('Connection error') || error.message?.includes('fetch failed')) {
      errorMessage = 'Unable to connect to OpenAI'
      suggestion = 'Please check: 1) Network connection 2) OPENAI_API_KEY in .env is correct 3) Whether proxy access is needed'
    }
    
    return NextResponse.json(
      { 
        error: `${errorMessage}${suggestion ? ` - ${suggestion}` : ''}`,
        details: error.message,
        code: error.code || error.status
      },
      { status: 500 }
    )
  }
}

