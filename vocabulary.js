// 词汇库定义 - 用于儿童识字小报的词汇联想
const VOCABULARY_DATABASE = {
    // 超市场景
    "超市": {
        core: ["shōu yín yuán 收银员", "huò jià 货架", "tuī chē 推车", "chū kǒu 出口", "rù kǒu 入口"],
        items: ["píng guǒ 苹果", "niú nǎi 牛奶", "miàn bāo 面包", "qiāo kè lì 巧克力", "yá gāo 牙膏", "shāmǐǎo 沙漏", "wán jù 玩具", "cài kūi 菜篮"],
        environment: ["dēng 灯", "qiáng 墙", "bō lí 玻璃", "mén 门", "chuāng 窗"]
    },

    // 医院场景
    "医院": {
        core: ["yī shēng 医生", "hù shì 护士", "bìng chuáng 病床", "yào xiàng 药箱", "zhěn suǒ 诊所"],
        items: ["tǐ wēn jì 体温计", "yì máo 针筒", "yào píán 药片", "shǒu shù dāo 手术刀", "tīng zhěn 器 听诊器", "yào shuǐ 药水", "miǎn yì jiǎo 疫苗脚", "chuáng dān 床单"],
        environment: ["zǒu láng 走廊", "děng hòu qū 等候区", "guà hào chuăng 挂号窗", "jiǔ zhěn 急诊", "yàojì 药剂"]
    },

    // 公园场景
    "公园": {
        core: ["huā 花朵", "shù 树", "cǎo 草", "cháng yǐ 长椅", "yóu lè chǎng 游乐场"],
        items: ["huā tán 花坛", "niǎo 鸟", "hú dié 蝴蝶", "qiū qiān 秋千", "huá tī 滑梯", "mà mǎ 木马", "qiáo 桥", "shuǐ chí 水池"],
        environment: ["lù 路", "dēng tá 灯塔", "wèi shēng jiān 卫生间", "tí shì pái 提示牌", "wū yún 乌云"]
    },

    // 学校场景
    "学校": {
        core: ["lǎo shī 老师", "xué shēng 学生", "jiǎng táng 讲堂", "hēi bǎn 黑板", "kè zhuō 课桌"],
        items: ["qiān bǐ 铅笔", "zuò yè běn 作业本", "shū bāo 书包", "wén jù hé 文具盒", "tǔ dì 图的", "yǎn zòu qì 演奏器", "zú qiú 足球", "lán qiú 篮球"],
        environment: ["jiào shì 教室", "cāo chǎng 操场", "tú shū guǎn 图书馆", "shí táng 食堂", "xíng zhèng lóu 行政楼"]
    },

    // 动物园场景
    "动物园": {
        core: ["hóu zi 猴子", "dà xiàng 大象", "lǎo hǔ 老虎", "cháng jǐng lù 长颈鹿", "xióng māo 熊猫"],
        items: ["kǒng què 孔雀", "shī zi 狮子", "hé mǎ 河马", "cháng bǐ xiàng 长鼻象", "xiǎo niǎo 小鸟", "yú 鱼", "shé 蛇", "wū guī 乌龟"],
        environment: ["lóng zi 笼子", "chi táng 池塘", "shí mù 石木", "cǎo dì 草地", "shuǐ 池", "shān 山"]
    }
};

// 根据主题获取词汇
function getVocabularyByTheme(theme) {
    // 直接匹配
    if (VOCABULARY_DATABASE[theme]) {
        return VOCABULARY_DATABASE[theme];
    }

    // 模糊匹配
    const themeLower = theme.toLowerCase();
    for (const [key, value] of Object.entries(VOCABULARY_DATABASE)) {
        if (key.includes(theme) || theme.includes(key)) {
            return value;
        }
    }

    // 默认返回通用词汇
    return {
        core: ["rén 人", "wù 物", "dì fang 地方", "dōng xi 东西", "shí jiān 时间"],
        items: ["shū 本", "bǐ 笔", "zhuō zi 桌子", "yǐ zi 椅子", "shuǐ 水", "fàn 饭", "mǐ 米", "cài 菜"],
        environment: ["fáng jiān 房间", "mén 门", "chuāng 窗", "dēng 灯", "qiáng 墙"]
    };
}

// 生成识字小报提示词
function generatePrompt(theme, title) {
    const vocab = getVocabularyByTheme(theme);

    // 格式化词汇列表
    const coreItems = vocab.core.join(', ');
    const commonItems = vocab.items.join(', ');
    const envItems = vocab.environment.join(', ');

    // 构建完整提示词
    const prompt = `请生成一张儿童识字小报《${theme}》，竖版 A4，学习小报版式，适合 5–9 岁孩子 认字与看图识物。

# 一、小报标题区（顶部）

**顶部居中大标题**：《${title}》

- **风格**：十字小报 / 儿童学习报感
- **文本要求**：大字、醒目、卡通手写体、彩色描边
- **装饰**：周围添加与 ${theme} 相关的贴纸风装饰，颜色鲜艳

# 二、小报主体（中间主画面）

画面中心是一幅 **卡通插画风的「${theme}」场景**：

- **整体气氛**：明亮、温暖、积极
- **构图**：物体边界清晰，方便对应文字，不要过于拥挤。

**场景分区与核心内容**

1.  **核心区域 A（主要对象）**：表现 ${theme} 的核心活动。
2.  **核心区域 B（配套设施）**：展示相关的工具或物品。
3.  **核心区域 C（环境背景）**：体现环境特征（如墙面、指示牌等）。

**主题人物**

- **角色**：1 位可爱卡通人物（职业/身份：与 ${theme} 匹配）。
- **动作**：正在进行与场景相关的自然互动。

# 三、必画物体与识字清单（Generated Content）

**请务必在画面中清晰绘制以下物体，并为其预留贴标签的位置：**

**1. 核心角色与设施：**
${coreItems}

**2. 常见物品/工具：**
${commonItems}

**3. 环境与装饰：**
${envItems}

_(注意：画面中的物体数量不限于此，但以上列表必须作为重点描绘对象)_

# 四、识字标注规则

对上述清单中的物体，贴上中文识字标签：

- **格式**：两行制（第一行拼音带声调，第二行简体汉字）。
- **样式**：彩色小贴纸风格，白底黑字或深色字，清晰可读。
- **排版**：标签靠近对应的物体，不遮挡主体。

# 五、画风参数

- **风格**：儿童绘本风 + 识字小报风
- **色彩**：高饱和、明快、温暖 (High Saturation, Warm Tone)
- **质量**：8k resolution, high detail, vector illustration style, clean lines.`;

    return {
        prompt: prompt,
        vocabulary: {
            core: vocab.core,
            items: vocab.items,
            environment: vocab.environment
        }
    };
}

// 解析词汇，返回格式化的词汇列表
function parseVocabularyList(vocabArray) {
    return vocabArray.map(item => {
        const parts = item.split(' ');
        return {
            chinese: parts[parts.length - 1],
            pinyin: parts.slice(0, -1).join(' ')
        };
    });
}

// 获取所有可用主题
function getAllThemes() {
    return Object.keys(VOCABULARY_DATABASE);
}

// 导出函数供其他模块使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getVocabularyByTheme,
        generatePrompt,
        parseVocabularyList,
        getAllThemes
    };
}