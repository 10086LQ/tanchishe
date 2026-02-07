// 互动节点数据
let interactiveNodes = [];
let userSelections = [];
let triggeredNodes = new Set();

// DOM 元素
const video = document.getElementById('videoPlayer');
const videoContainer = document.getElementById('videoContainer');
const questionOverlay = document.getElementById('questionOverlay');
const questionTitle = document.getElementById('questionTitle');
const optionsContainer = document.getElementById('optionsContainer');
const nodesList = document.getElementById('nodesList');
const resultsLog = document.getElementById('resultsLog');

// 自定义控件元素
const customControls = document.getElementById('customControls');
const playPauseBtn = document.getElementById('playPauseBtn');
const progressBar = document.getElementById('progressBar');
const progressFilled = document.getElementById('progressFilled');
const timeDisplay = document.getElementById('timeDisplay');
const volumeSlider = document.getElementById('volumeSlider');
const fullscreenBtn = document.getElementById('fullscreenBtn');

// 表单元素
const triggerTimeInput = document.getElementById('triggerTime');
const questionTextInput = document.getElementById('questionText');
const optionAInput = document.getElementById('optionA');
const optionBInput = document.getElementById('optionB');
const optionCInput = document.getElementById('optionC');
const optionDInput = document.getElementById('optionD');
const addNodeBtn = document.getElementById('addNodeBtn');

// 添加互动节点
addNodeBtn.addEventListener('click', () => {
    const triggerTime = parseFloat(triggerTimeInput.value);
    const question = questionTextInput.value.trim();
    const options = [
        { label: 'A', text: optionAInput.value.trim() },
        { label: 'B', text: optionBInput.value.trim() },
        { label: 'C', text: optionCInput.value.trim() },
        { label: 'D', text: optionDInput.value.trim() }
    ].filter(opt => opt.text !== '');

    if (isNaN(triggerTime) || triggerTime < 0) {
        alert('请输入有效的触发时间！');
        return;
    }

    if (question === '') {
        alert('请输入问题标题！');
        return;
    }

    if (options.length === 0) {
        alert('请至少输入一个选项！');
        return;
    }

    const node = {
        id: Date.now(),
        triggerTime: triggerTime,
        question: question,
        options: options
    };

    interactiveNodes.push(node);
    interactiveNodes.sort((a, b) => a.triggerTime - b.triggerTime);
    
    renderNodesList();
    
    // 清空表单
    triggerTimeInput.value = '';
    questionTextInput.value = '';
    optionAInput.value = '';
    optionBInput.value = '';
    optionCInput.value = '';
    optionDInput.value = '';
    
    alert('互动节点添加成功！');
});

// 渲染节点列表
function renderNodesList() {
    if (interactiveNodes.length === 0) {
        nodesList.innerHTML = '<div class="empty-message">暂无互动节点，请添加</div>';
        return;
    }

    nodesList.innerHTML = interactiveNodes.map(node => `
        <div class="node-item">
            <div class="node-info">
                <div class="node-time">${node.triggerTime.toFixed(1)}秒</div>
                <div class="node-question">${node.question}</div>
                <div class="node-question">选项: ${node.options.map(o => o.label + ': ' + o.text).join(', ')}</div>
            </div>
            <button class="btn-delete" onclick="deleteNode(${node.id})">删除</button>
        </div>
    `).join('');
}

// 删除节点
function deleteNode(nodeId) {
    interactiveNodes = interactiveNodes.filter(node => node.id !== nodeId);
    triggeredNodes.delete(nodeId);
    renderNodesList();
}

// 监听视频播放时间
video.addEventListener('timeupdate', () => {
    const currentTime = video.currentTime;
    
    // 检查是否需要触发互动节点
    for (let node of interactiveNodes) {
        if (!triggeredNodes.has(node.id) && 
            currentTime >= node.triggerTime && 
            currentTime < node.triggerTime + 0.5) {
            
            triggerInteractiveNode(node);
            triggeredNodes.add(node.id);
            break;
        }
    }
});

// 触发互动节点
function triggerInteractiveNode(node) {
    // 暂停视频
    video.pause();
    
    // 显示问题标题
    questionTitle.textContent = node.question;
    
    // 生成选项按钮
    optionsContainer.innerHTML = node.options.map(option => `
        <button class="option-btn" onclick="selectOption(${node.id}, '${option.label}', '${option.text}')">
            ${option.label}. ${option.text}
        </button>
    `).join('');
    
    // 显示弹窗
    questionOverlay.classList.remove('hidden');
}

// 选择选项
function selectOption(nodeId, optionLabel, optionText) {
    const node = interactiveNodes.find(n => n.id === nodeId);
    
    // 记录用户选择
    const selection = {
        time: new Date().toLocaleString(),
        triggerTime: node.triggerTime,
        question: node.question,
        selectedOption: optionLabel,
        selectedText: optionText
    };
    
    userSelections.push(selection);
    
    // 隐藏弹窗
    questionOverlay.classList.add('hidden');
    
    // 继续播放视频
    video.play();
    
    // 更新结果日志
    renderResultsLog();
    
    // 在控制台输出选择数据
    console.log('用户选择:', selection);
}

// 渲染结果日志
function renderResultsLog() {
    if (userSelections.length === 0) {
        resultsLog.innerHTML = '<div class="empty-message">暂无选择记录</div>';
        return;
    }

    resultsLog.innerHTML = userSelections.map((selection, index) => `
        <div class="result-item">
            <div class="result-time">记录 #${index + 1} - ${selection.time}</div>
            <div class="result-answer">触发时间: ${selection.triggerTime.toFixed(1)}秒</div>
            <div class="result-answer">问题: ${selection.question}</div>
            <div class="result-answer">选择: ${selection.selectedOption}. ${selection.selectedText}</div>
        </div>
    `).join('');
}

// 视频播放时重置已触发的节点
video.addEventListener('play', () => {
    // 如果视频重新开始播放，清除已触发标记
    const currentTime = video.currentTime;
    triggeredNodes.forEach(nodeId => {
        const node = interactiveNodes.find(n => n.id === nodeId);
        if (node && currentTime < node.triggerTime) {
            triggeredNodes.delete(nodeId);
        }
    });
});

// 视频跳转时重置已触发的节点
video.addEventListener('seeked', () => {
    const currentTime = video.currentTime;
    triggeredNodes.forEach(nodeId => {
        const node = interactiveNodes.find(n => n.id === nodeId);
        if (node && currentTime < node.triggerTime) {
            triggeredNodes.delete(nodeId);
        }
    });
});

// ========== 自定义视频控件 ==========

// 播放/暂停
playPauseBtn.addEventListener('click', togglePlayPause);
video.addEventListener('click', togglePlayPause);

function togglePlayPause() {
    if (video.paused) {
        video.play();
        playPauseBtn.textContent = '⏸';
    } else {
        video.pause();
        playPauseBtn.textContent = '▶';
    }
}

// 更新进度条
video.addEventListener('timeupdate', updateProgress);

function updateProgress() {
    const percent = (video.currentTime / video.duration) * 100;
    progressFilled.style.width = percent + '%';
    
    const currentMin = Math.floor(video.currentTime / 60);
    const currentSec = Math.floor(video.currentTime % 60);
    const durationMin = Math.floor(video.duration / 60);
    const durationSec = Math.floor(video.duration % 60);
    
    timeDisplay.textContent = `${currentMin}:${currentSec.toString().padStart(2, '0')} / ${durationMin}:${durationSec.toString().padStart(2, '0')}`;
}

// 点击进度条跳转
progressBar.addEventListener('click', function(e) {
    const rect = progressBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    video.currentTime = percent * video.duration;
});

// 音量控制
volumeSlider.addEventListener('input', function() {
    video.volume = this.value / 100;
});

// 全屏控制
fullscreenBtn.addEventListener('click', toggleFullscreen);

function toggleFullscreen() {
    if (!document.fullscreenElement && 
        !document.webkitFullscreenElement && 
        !document.mozFullScreenElement && 
        !document.msFullscreenElement) {
        // 进入全屏
        if (videoContainer.requestFullscreen) {
            videoContainer.requestFullscreen();
        } else if (videoContainer.webkitRequestFullscreen) {
            videoContainer.webkitRequestFullscreen();
        } else if (videoContainer.mozRequestFullScreen) {
            videoContainer.mozRequestFullScreen();
        } else if (videoContainer.msRequestFullscreen) {
            videoContainer.msRequestFullscreen();
        }
    } else {
        // 退出全屏
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }
}

// 监听全屏变化
document.addEventListener('fullscreenchange', updateFullscreenButton);
document.addEventListener('webkitfullscreenchange', updateFullscreenButton);
document.addEventListener('mozfullscreenchange', updateFullscreenButton);
document.addEventListener('MSFullscreenChange', updateFullscreenButton);

function updateFullscreenButton() {
    const isFullscreen = document.fullscreenElement || 
                        document.webkitFullscreenElement || 
                        document.mozFullScreenElement || 
                        document.msFullscreenElement;
    
    if (isFullscreen) {
        fullscreenBtn.textContent = '⛶';
        // 强制设置视频尺寸
        video.style.width = '100vw';
        video.style.height = '100vh';
        video.style.objectFit = 'cover';
        video.style.position = 'fixed';
        video.style.top = '0';
        video.style.left = '0';
        video.style.zIndex = '1';
    } else {
        fullscreenBtn.textContent = '⛶';
        // 恢复正常样式
        video.style.width = '100%';
        video.style.height = 'auto';
        video.style.objectFit = 'initial';
        video.style.position = 'relative';
        video.style.top = 'auto';
        video.style.left = 'auto';
        video.style.zIndex = 'auto';
    }
}

// 鼠标移动显示控件
let controlsTimeout;
videoContainer.addEventListener('mousemove', function() {
    customControls.style.opacity = '1';
    clearTimeout(controlsTimeout);
    controlsTimeout = setTimeout(function() {
        if (!video.paused) {
            customControls.style.opacity = '0';
        }
    }, 3000);
});

videoContainer.addEventListener('mouseleave', function() {
    if (!video.paused) {
        customControls.style.opacity = '0';
    }
});

// 视频暂停时显示控件
video.addEventListener('pause', function() {
    customControls.style.opacity = '1';
});

video.addEventListener('play', function() {
    clearTimeout(controlsTimeout);
    controlsTimeout = setTimeout(function() {
        customControls.style.opacity = '0';
    }, 3000);
});

// ========== 互动节点功能 ==========

// 初始化
renderNodesList();
renderResultsLog();

// 添加一个默认的示例节点
interactiveNodes.push({
    id: Date.now(),
    triggerTime: 5,
    question: '这个视频的主角是什么动物？',
    options: [
        { label: 'A', text: '兔子' },
        { label: 'B', text: '老鼠' },
        { label: 'C', text: '松鼠' },
        { label: 'D', text: '猫' }
    ]
});

renderNodesList();
