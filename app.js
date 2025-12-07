// 儿童识字小报生成器 - 主应用逻辑
class WordNewspaperApp {
    constructor() {
        this.currentPrompt = null;
        this.currentVocabulary = null;
        this.generationHistory = this.loadHistory();
        this.currentTaskId = null;
        this.init();
    }

    // 初始化应用
    init() {
        this.bindEvents();
        this.loadHistoryDisplay();

        // 检查API密钥
        if (!nanoBananaAPI.hasApiKey()) {
            this.showAPIModal();
        }
    }

    // 绑定事件
    bindEvents() {
        // 生成按钮
        document.getElementById('generate-btn').addEventListener('click', () => {
            this.handleGenerate();
        });

        // 输入框变化事件
        document.getElementById('theme').addEventListener('input', () => {
            this.checkInputs();
        });

        document.getElementById('title').addEventListener('input', () => {
            this.checkInputs();
        });

        // 示例标签点击
        document.querySelectorAll('.example-tag').forEach(tag => {
            tag.addEventListener('click', (e) => {
                const theme = e.target.dataset.theme;
                document.getElementById('theme').value = theme;
                document.getElementById('title').value = `《走进${theme}》`;
                this.checkInputs();
            });
        });

        // 下载按钮
        document.getElementById('download-btn').addEventListener('click', () => {
            this.handleDownload();
        });

        // 重新生成按钮
        document.getElementById('regenerate-btn').addEventListener('click', () => {
            this.handleRegenerate();
        });

        // 设置按钮
        document.getElementById('settings-btn').addEventListener('click', () => {
            this.showAPIModal();
        });

        // API设置模态框
        document.querySelector('.close').addEventListener('click', () => {
            this.hideAPIModal();
        });

        document.getElementById('save-api-btn').addEventListener('click', () => {
            this.saveApiKey();
        });

        // 点击模态框外部关闭
        document.getElementById('api-modal').addEventListener('click', (e) => {
            if (e.target.id === 'api-modal') {
                this.hideAPIModal();
            }
        });

        // Enter键触发生成
        document.getElementById('title').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !document.getElementById('generate-btn').disabled) {
                this.handleGenerate();
            }
        });
    }

    // 检查输入并启用/禁用生成按钮
    checkInputs() {
        const theme = document.getElementById('theme').value.trim();
        const title = document.getElementById('title').value.trim();
        const generateBtn = document.getElementById('generate-btn');

        if (theme && title) {
            generateBtn.disabled = false;
        } else {
            generateBtn.disabled = true;
        }
    }

    // 处理生成
    async handleGenerate() {
        const theme = document.getElementById('theme').value.trim();
        const title = document.getElementById('title').value.trim();

        if (!theme || !title) {
            alert('请填写主题和标题');
            return;
        }

        // 检查API密钥
        if (!nanoBananaAPI.hasApiKey()) {
            alert('请先设置API密钥');
            this.showAPIModal();
            return;
        }

        // 生成提示词
        const result = window.generatePrompt(theme, title);
        this.currentPrompt = result.prompt;
        this.currentVocabulary = result.vocabulary;

        // 显示提示词预览
        this.showPromptPreview();

        // 生成图片
        this.generateImage();
    }

    // 显示提示词预览
    showPromptPreview() {
        const previewSection = document.getElementById('prompt-preview');
        const promptText = document.getElementById('prompt-text');
        const vocabularyGrid = document.getElementById('vocabulary-grid');

        // 显示提示词
        promptText.textContent = this.currentPrompt;

        // 显示词汇列表
        vocabularyGrid.innerHTML = '';
        const allVocab = [
            ...this.currentVocabulary.core,
            ...this.currentVocabulary.items,
            ...this.currentVocabulary.environment
        ];

        allVocab.forEach(item => {
            const parts = item.split(' ');
            const chinese = parts[parts.length - 1];
            const pinyin = parts.slice(0, -1).join(' ');

            const vocabItem = document.createElement('div');
            vocabItem.className = 'vocabulary-item';
            vocabItem.innerHTML = `
                <div class="pinyin">${pinyin}</div>
                <div class="chinese">${chinese}</div>
            `;
            vocabularyGrid.appendChild(vocabItem);
        });

        previewSection.style.display = 'block';
        previewSection.scrollIntoView({ behavior: 'smooth' });
    }

    // 生成图片
    async generateImage() {
        const resultSection = document.getElementById('result-section');
        const progressContainer = document.getElementById('progress-container');
        const resultContainer = document.getElementById('result-container');
        const generateBtn = document.getElementById('generate-btn');

        // 显示结果区域
        resultSection.style.display = 'block';
        progressContainer.style.display = 'block';
        resultContainer.style.display = 'none';
        resultSection.scrollIntoView({ behavior: 'smooth' });

        // 禁用生成按钮
        generateBtn.disabled = true;
        generateBtn.querySelector('.btn-text').style.display = 'none';
        generateBtn.querySelector('.loading').style.display = 'inline';

        try {
            // 更新进度文本
            const progressText = progressContainer.querySelector('.progress-text');

            // 开始生成任务
            this.currentTaskId = await nanoBananaAPI.createTask(this.currentPrompt, {
                aspect_ratio: '3:4',
                resolution: '4K',
                output_format: 'png'
            });

            // 轮询任务状态
            const result = await nanoBananaAPI.pollTaskUntilComplete(
                this.currentTaskId,
                {
                    onProgress: (progress) => {
                        const { state, retryCount, maxRetries } = progress;

                        if (state === 'waiting') {
                            progressText.textContent = `正在生成中... (${retryCount}/${maxRetries})`;
                        }
                    }
                }
            );

            if (result.success) {
                // 生成成功
                const imageUrl = result.images[0];
                this.displayResult(imageUrl);

                // 保存到历史记录
                this.saveToHistory(imageUrl);
            } else {
                // 生成失败
                throw new Error(result.error);
            }

        } catch (error) {
            console.error('生成失败:', error);
            alert(`生成失败: ${error.message}`);

            // 隐藏结果区域
            resultSection.style.display = 'none';
        } finally {
            // 恢复按钮状态
            generateBtn.disabled = false;
            generateBtn.querySelector('.btn-text').style.display = 'inline';
            generateBtn.querySelector('.loading').style.display = 'none';
        }
    }

    // 显示生成结果
    displayResult(imageUrl) {
        const progressContainer = document.getElementById('progress-container');
        const resultContainer = document.getElementById('result-container');
        const generatedImage = document.getElementById('generated-image');

        generatedImage.src = imageUrl;
        progressContainer.style.display = 'none';
        resultContainer.style.display = 'block';
    }

    // 处理下载
    async handleDownload() {
        const imageUrl = document.getElementById('generated-image').src;
        const theme = document.getElementById('theme').value.trim();
        const title = document.getElementById('title').value.trim();

        const filename = `${title}_${theme}.png`;

        try {
            await nanoBananaAPI.downloadImage(imageUrl, filename);
        } catch (error) {
            console.error('下载失败:', error);
            alert('下载失败，请重试');
        }
    }

    // 处理重新生成
    handleRegenerate() {
        if (this.currentPrompt) {
            this.generateImage();
        }
    }

    // 保存到历史记录
    saveToHistory(imageUrl) {
        const theme = document.getElementById('theme').value.trim();
        const title = document.getElementById('title').value.trim();

        const historyItem = {
            id: Date.now(),
            theme,
            title,
            imageUrl,
            timestamp: new Date().toISOString()
        };

        // 添加到历史记录数组开头
        this.generationHistory.unshift(historyItem);

        // 最多保留20条记录
        if (this.generationHistory.length > 20) {
            this.generationHistory = this.generationHistory.slice(0, 20);
        }

        // 保存到本地存储
        this.saveHistory();

        // 更新显示
        this.loadHistoryDisplay();
    }

    // 加载历史记录显示
    loadHistoryDisplay() {
        const historyGrid = document.getElementById('history-grid');

        if (this.generationHistory.length === 0) {
            historyGrid.innerHTML = '<p class="empty-history">暂无历史记录</p>';
            return;
        }

        historyGrid.innerHTML = '';

        this.generationHistory.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <img src="${item.imageUrl}" alt="${item.title}">
                <div class="history-info">
                    <div class="history-title">${item.title}</div>
                    <div class="history-date">${new Date(item.timestamp).toLocaleDateString()}</div>
                </div>
            `;

            // 点击加载历史记录
            historyItem.addEventListener('click', () => {
                this.loadFromHistory(item);
            });

            historyGrid.appendChild(historyItem);
        });
    }

    // 从历史记录加载
    loadFromHistory(item) {
        document.getElementById('theme').value = item.theme;
        document.getElementById('title').value = item.title;

        // 显示图片
        const resultSection = document.getElementById('result-section');
        const resultContainer = document.getElementById('result-container');
        const generatedImage = document.getElementById('generated-image');

        generatedImage.src = item.imageUrl;
        progressContainer.style.display = 'none';
        resultContainer.style.display = 'block';
        resultSection.style.display = 'block';

        // 滚动到结果
        resultSection.scrollIntoView({ behavior: 'smooth' });

        // 重新生成提示词
        const result = window.generatePrompt(item.theme, item.title);
        this.currentPrompt = result.prompt;
        this.currentVocabulary = result.vocabulary;
        this.showPromptPreview();
    }

    // 保存历史记录到本地存储
    saveHistory() {
        localStorage.setItem('wordnewspaper_history', JSON.stringify(this.generationHistory));
    }

    // 加载历史记录
    loadHistory() {
        const saved = localStorage.getItem('wordnewspaper_history');
        return saved ? JSON.parse(saved) : [];
    }

    // 显示API设置模态框
    showAPIModal() {
        document.getElementById('api-modal').style.display = 'flex';
        if (nanoBananaAPI.apiKey) {
            document.getElementById('api-key').value = nanoBananaAPI.apiKey;
        }
    }

    // 隐藏API设置模态框
    hideAPIModal() {
        document.getElementById('api-modal').style.display = 'none';
    }

    // 保存API密钥
    saveApiKey() {
        const apiKey = document.getElementById('api-key').value.trim();

        if (!apiKey) {
            alert('请输入API密钥');
            return;
        }

        nanoBananaAPI.saveApiKey(apiKey);
        alert('API密钥已保存');
        this.hideAPIModal();
    }
}

// 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new WordNewspaperApp();
});