// Nano Banana Pro API 集成模块
class NanoBananaAPI {
    constructor() {
        this.baseURL = 'https://api.kie.ai/api/v1/jobs';
        this.apiKey = null;
        this.loadApiKey();
    }

    // 从本地存储加载API密钥
    loadApiKey() {
        this.apiKey = localStorage.getItem('nanobanana_api_key');
    }

    // 保存API密钥到本地存储
    saveApiKey(apiKey) {
        this.apiKey = apiKey;
        localStorage.setItem('nanobanana_api_key', apiKey);
    }

    // 检查是否有API密钥
    hasApiKey() {
        return !!this.apiKey;
    }

    // 创建生成任务
    async createTask(prompt, options = {}) {
        const defaultOptions = {
            aspect_ratio: '3:4',  // 竖版A4
            resolution: '4K',     // 高分辨率
            output_format: 'png',
            image_input: []
        };

        const taskOptions = { ...defaultOptions, ...options };

        const payload = {
            model: 'nano-banana-pro',
            input: {
                prompt,
                ...taskOptions
            }
        };

        try {
            const response = await fetch(`${this.baseURL}/createTask`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data.data.taskId;
        } catch (error) {
            console.error('创建任务失败:', error);
            throw error;
        }
    }

    // 查询任务状态
    async queryTaskStatus(taskId) {
        try {
            const response = await fetch(`${this.baseURL}/recordInfo?taskId=${taskId}`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data.data;
        } catch (error) {
            console.error('查询任务状态失败:', error);
            throw error;
        }
    }

    // 轮询任务直到完成
    async pollTaskUntilComplete(taskId, options = {}) {
        const {
            maxRetries = 60,      // 最大重试次数
            interval = 2000,      // 轮询间隔（毫秒）
            onProgress = null     // 进度回调
        } = options;

        let retryCount = 0;

        while (retryCount < maxRetries) {
            try {
                const taskData = await this.queryTaskStatus(taskId);

                // 调用进度回调
                if (onProgress) {
                    onProgress({
                        state: taskData.state,
                        retryCount: retryCount + 1,
                        maxRetries,
                        taskData
                    });
                }

                // 检查任务状态
                if (taskData.state === 'success') {
                    // 解析结果
                    const resultJson = JSON.parse(taskData.resultJson);
                    return {
                        success: true,
                        images: resultJson.resultUrls || [],
                        taskData
                    };
                } else if (taskData.state === 'fail') {
                    return {
                        success: false,
                        error: taskData.failMsg || '任务失败',
                        taskData
                    };
                }

                // 如果仍在等待，继续轮询
                retryCount++;
                await new Promise(resolve => setTimeout(resolve, interval));

            } catch (error) {
                console.error('轮询任务状态时出错:', error);
                retryCount++;

                // 网络错误时延迟后继续
                if (retryCount < maxRetries) {
                    await new Promise(resolve => setTimeout(resolve, interval));
                }
            }
        }

        // 超时
        throw new Error(`任务超时，已重试 ${maxRetries} 次`);
    }

    // 一键生成（创建任务并等待完成）
    async generateImage(prompt, options = {}) {
        // 创建任务
        const taskId = await this.createTask(prompt, options);

        // 轮询直到完成
        const result = await this.pollTaskUntilComplete(taskId, options);

        if (result.success) {
            return result.images[0]; // 返回第一张图片的URL
        } else {
            throw new Error(result.error);
        }
    }

    // 下载图片
    async downloadImage(imageUrl, filename) {
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();

            // 创建下载链接
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename || `儿童识字小报_${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('下载图片失败:', error);
            throw error;
        }
    }
}

// 创建全局API实例
const nanoBananaAPI = new NanoBananaAPI();

// 导出API实例
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NanoBananaAPI, nanoBananaAPI };
}