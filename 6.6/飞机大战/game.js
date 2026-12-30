// 游戏画布和上下文
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 全屏功能
const fullscreenBtn = document.getElementById('fullscreenBtn');
const gameContainer = document.querySelector('.game-container');
const gameCanvas = document.getElementById('gameCanvas');

if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', toggleFullscreen);
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log('无法进入全屏模式:', err.message);
        });
    } else {
        document.exitFullscreen();
    }
}

// 监听全屏状态变化
document.addEventListener('fullscreenchange', () => {
    if (fullscreenBtn) {
        fullscreenBtn.textContent = document.fullscreenElement ? '退出全屏' : '全屏';
    }
    
    if (document.fullscreenElement) {
        // 进入全屏模式，调整游戏容器和画布大小
        if (gameContainer) {
            gameContainer.style.width = '100vw';
            gameContainer.style.height = '100vh';
            gameContainer.style.borderRadius = '0';
            gameContainer.style.border = 'none';
        }
        
        if (gameCanvas) {
            // 保持画布的宽高比（800:450 = 16:9）
            const screenRatio = window.innerWidth / window.innerHeight;
            const targetRatio = 16 / 9;
            
            if (screenRatio > targetRatio) {
                // 屏幕更宽，以高度为基准
                gameCanvas.style.height = '100vh';
                gameCanvas.style.width = 'auto';
            } else {
                // 屏幕更高，以宽度为基准
                gameCanvas.style.width = '100vw';
                gameCanvas.style.height = 'auto';
            }
            
            // 确保画布始终居中
            gameCanvas.style.margin = '0 auto';
            gameCanvas.style.display = 'block';
        }
    } else {
        // 退出全屏模式，恢复原来的样式
        if (gameContainer) {
            gameContainer.style.width = '';
            gameContainer.style.height = '';
            gameContainer.style.borderRadius = '';
            gameContainer.style.border = '';
        }
        
        if (gameCanvas) {
            gameCanvas.style.width = '';
            gameCanvas.style.height = '';
            gameCanvas.style.margin = '';
        }
    }
});

// 游戏提示功能
function displayHint(message) {
    const hintsContent = document.getElementById('hintsContent');
    if (hintsContent) {
        hintsContent.innerHTML += `<p>${message}</p>`;
    }
}

function clearHints() {
    const hintsContent = document.getElementById('hintsContent');
    if (hintsContent) {
        hintsContent.innerHTML = '';
    }
}

// 显示商店物品使用提示和操作提醒
function showStoreItemHints() {
    clearHints();
    
    // 检查已购买的物品并显示提示
    if (storeItems['extra-life'] > 0) {
        displayHint('💖 额外生命已自动添加到您的生命值中！');
    }
    if (storeItems['shield']) {
        displayHint('🛡️ 护盾已激活，可抵挡一次伤害！');
    }
    if (storeItems['power-up']) {
        displayHint('⚡ 火力升级已应用，您的攻击更强大了！');
    }
    if (storeItems['invincibility']) {
        displayHint('✨ 无敌效果已激活，5秒内不会受到伤害！');
    }
    if (storeItems['fast-shoot']) {
        displayHint('🚀 快速射击效果已激活，子弹冷却时间减少！');
    }
    if (storeItems['nuke'] > 0) {
        displayHint('💣 核弹已准备就绪，按N键使用可清除屏幕上的所有敌人！');
    }
    
    // 添加方向射击操作提醒（仅在自由模式下显示）
    if (bulletDirectionMode === 'free') {
        displayHint('🎯 自由射击模式：使用WASD键发射不同方向的炮弹！');
        displayHint('↖️ Q键：左上方向 | ↗️ E键：右上方向');
        displayHint('↙️ Z键：左下方向 | ↘️ X键：右下方向');
        displayHint('↑️ W键：向上方向 | ↓️ S键：向下方向');
        displayHint('←️ A键：向左方向 | →️ D键：向右方向');
    } else {
        displayHint('🎮 按空格键发射向上的炮弹，使用方向键移动战机！');
    }
    
    // 显示默认操作提示
    displayHint('⌨️ 操作说明：方向键移动，空格键射击，P键暂停！');
}

// 游戏状态变量
let gameRunning = false;
let gamePaused = false;
let score = 0;
let score2 = 0;
let lives = 3;
let lives2 = 3;
let level = 1;
let power = 1;
let power2 = 1;
let combo = 0;
let lastEnemyTime = 0;
let lastPropTime = 0;
let bossSpawned = false;
let bossHealth = 0;
let bossMaxHealth = 0;
let difficulty = 'normal';
let soundEnabled = true;
let selectedLevel = 1;
let selectedPlane = 0;
let bulletDirectionMode = 'free'; // 'up' 向上发射, 'free' 自由控制
let gameMode = 'single'; // 'single' 单人模式, 'double' 双人模式
let highScore = 0;
// 商店系统初始化
let storeItems = {
    'extra-life': 0,
    'shield': false,
    'power-up': false,
    'score-boost': false,
    'nuke': 0,
    'invincibility': false,
    'fast-shoot': false
};

// 音效管理
let audioContext;
let soundEffects = {};
let backgroundMusic;

// 商店系统初始化
function initStore() {
    // 从本地存储加载高分和商店物品
    const savedHighScore = localStorage.getItem('cottonCandyWarHighScore');
    if (savedHighScore) {
        highScore = parseInt(savedHighScore);
    }
    
    const savedStoreItems = localStorage.getItem('cottonCandyWarStoreItems');
    if (savedStoreItems) {
        storeItems = JSON.parse(savedStoreItems);
    }
    
    // 商店返回按钮事件
    const storeBackBtn = document.getElementById('storeBackBtn');
    if (storeBackBtn) {
        storeBackBtn.addEventListener('click', () => {
            document.getElementById('storeScreen').style.display = 'none';
            document.getElementById('startScreen').style.display = 'block';
        });
    }
    
    // 商店按钮点击事件
    const storeBtn = document.getElementById('storeBtn');
    if (storeBtn) {
        storeBtn.addEventListener('click', () => {
            // 更新商店显示的分数
            document.getElementById('storeScore').textContent = score;
            // 显示商店界面
            document.getElementById('startScreen').style.display = 'none';
            document.getElementById('storeScreen').style.display = 'block';
            // 播放选择音效
            if (soundEffects.select) soundEffects.select();
        });
    }
    
    // 购买按钮事件
    document.querySelectorAll('.buy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const storeItem = btn.closest('.store-item');
            const itemType = storeItem.dataset.item;
            const price = parseInt(storeItem.dataset.price);
            
            if (score >= price) {
                // 扣除积分
                score -= price;
                highScore = Math.max(highScore, score);
                
                // 应用商品效果
            switch(itemType) {
                case 'extra-life':
                    storeItems['extra-life'] += 1;
                    break;
                case 'shield':
                    storeItems['shield'] = true;
                    break;
                case 'power-up':
                    storeItems['power-up'] = true;
                    break;
                case 'score-boost':
                    storeItems['score-boost'] = true;
                    break;
                case 'nuke':
                    storeItems['nuke'] += 1;
                    break;
                case 'invincibility':
                    storeItems['invincibility'] = true;
                    break;
                case 'fast-shoot':
                    storeItems['fast-shoot'] = true;
                    break;
            }
                
                // 保存数据
                localStorage.setItem('cottonCandyWarHighScore', highScore.toString());
                localStorage.setItem('cottonCandyWarStoreItems', JSON.stringify(storeItems));
                
                // 更新商店显示
                updateStoreDisplay();
                
                // 播放购买音效
                if (soundEffects.purchase) soundEffects.purchase();
            }
        });
    });
}

// 更新商店显示
function updateStoreDisplay() {
    const storeScoreElement = document.getElementById('storeScore');
    if (storeScoreElement) {
        storeScoreElement.textContent = score;
    }
}

// 战机图片对象
const planeImages = {
    0: new Image(), // 棉花糖战机
    1: new Image(), // 坦克战机
    2: new Image(), // 速度战机
    3: new Image()  // 毛绒战机
};

// 加载战机图片
function loadPlaneImages() {
    planeImages[0].src = 'BgSub_1_(1).png';
    planeImages[1].src = 'BgSub_BgSub_1_(4).png';
    planeImages[2].src = 'BgSub_1_(2).png';
    planeImages[3].src = 'BgSub_1_(3).png';
}

// 全屏开始页面事件监听
window.addEventListener('load', () => {
    // 初始化音频
    initAudio();
    
    // 初始化商店系统
    initStore();
    
    const startNowBtn = document.getElementById('startNowBtn');
    if (startNowBtn) {
        startNowBtn.addEventListener('click', () => {
            // 恢复音频上下文（解决自动播放限制）
            if (audioContext && audioContext.state === 'suspended') {
                audioContext.resume();
            }
            // 隐藏全屏开始页面
            document.getElementById('fullscreenStart').style.display = 'none';
            // 跳转到战机选择页面
            document.getElementById('planeSelectScreen').style.display = 'block';
            // 播放选择音效
            if (soundEffects.select) soundEffects.select();
        });
    }
    
    // 页面进入音效处理
    function playEntrySound() {
        // 确保音频上下文已经恢复
        if (audioContext && audioContext.state === 'suspended') {
            audioContext.resume().then(() => {
                if (soundEnabled && soundEffects.enterGame) {
                    soundEffects.enterGame();
                }
            });
        } else if (soundEnabled && audioContext && soundEffects.enterGame) {
            soundEffects.enterGame();
        }
        // 移除事件监听器，只播放一次
        document.removeEventListener('click', playEntrySound);
        document.removeEventListener('touchstart', playEntrySound);
    }
    
    // 监听用户交互以播放进入音效
    document.addEventListener('click', playEntrySound);
    document.addEventListener('touchstart', playEntrySound);
    
    // 立即尝试播放进入音效，不依赖自动触发
    // 由于浏览器自动播放限制，可能需要用户交互才能播放
    playEntrySound();
});

// 初始化音频上下文
function initAudio() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        createSoundEffects();
        loadPlaneImages();
    } catch (e) {
        console.error('Web Audio API 不支持:', e);
        soundEnabled = false;
    }
}

// 音频节流器，避免频繁播放同一音效
const soundThrottlers = {
    shoot: { lastPlayed: 0, cooldown: 50 }, // 50ms冷却
    explosion: { lastPlayed: 0, cooldown: 100 }, // 100ms冷却
    powerup: { lastPlayed: 0, cooldown: 200 }, // 200ms冷却
    hit: { lastPlayed: 0, cooldown: 200 }, // 200ms冷却
    select: { lastPlayed: 0, cooldown: 100 } // 100ms冷却
};

// 检查音效是否可以播放（节流）
function canPlaySound(soundName) {
    if (!soundThrottlers[soundName]) return true;
    
    const now = Date.now();
    if (now - soundThrottlers[soundName].lastPlayed > soundThrottlers[soundName].cooldown) {
        soundThrottlers[soundName].lastPlayed = now;
        return true;
    }
    return false;
}

// 创建音效 - 优化版本，减少音频节点创建和提高性能
function createSoundEffects() {
    // 射击音效 - 优化版本，使用更简单的音频节点结构
    soundEffects.shoot = () => {
        if (!soundEnabled || !audioContext || !canPlaySound('shoot')) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 简化频率变化
        oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.08);
        
        // 简化音量控制
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.08);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.08);
    };
    
    // 爆炸音效 - 优化版本，减少振荡器数量
    soundEffects.explosion = () => {
        if (!soundEnabled || !audioContext || !canPlaySound('explosion')) return;
        
        // 只使用一个振荡器，简化音频结构
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'sawtooth';
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 简化频率变化
        oscillator.frequency.setValueAtTime(150, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.25);
        
        // 简化音量控制
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.25, audioContext.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.25);
    };
    
    // 道具拾取音效 - 优化版本
    soundEffects.powerup = () => {
        if (!soundEnabled || !audioContext || !canPlaySound('powerup')) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'triangle';
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 简化频率变化
        oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.15);
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.3);
        
        // 简化音量控制
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.15, audioContext.currentTime + 0.05);
        gainNode.gain.setValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    };
    
    // 受伤音效 - 优化版本
    soundEffects.hit = () => {
        if (!soundEnabled || !audioContext || !canPlaySound('hit')) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'sawtooth';
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 简化频率变化
        oscillator.frequency.setValueAtTime(500, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.15);
        
        // 简化音量控制
        gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.15);
    };
    
    // Boss出现音效 - 优化版本
    soundEffects.boss = () => {
        if (!soundEnabled || !audioContext) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(100, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 1.0);
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.0);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 1.0);
    };
    
    // 胜利音效 - 优化版本
    soundEffects.victory = () => {
        if (!soundEnabled || !audioContext) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(500, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1000, audioContext.currentTime + 0.5);
        
        gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    };
    
    // 失败音效 - 优化版本
    soundEffects.defeat = () => {
        if (!soundEnabled || !audioContext) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 1.0);
        
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.0);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 1.0);
    };
    
    // 进入游戏音效 - 优化版本
    soundEffects.enterGame = () => {
        if (!soundEnabled || !audioContext) return;
        
        // 使用两个振荡器，保持和弦效果但简化结构
        const oscillator1 = audioContext.createOscillator();
        const oscillator2 = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator1.type = 'sine';
        oscillator2.type = 'sine';
        
        oscillator1.connect(gainNode);
        oscillator2.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 主音和和弦音
        oscillator1.frequency.setValueAtTime(261.63, audioContext.currentTime); // C4
        oscillator2.frequency.setValueAtTime(329.63, audioContext.currentTime); // E4
        
        // 缓慢上升的频率
        oscillator1.frequency.setValueAtTime(392.00, audioContext.currentTime + 1.0); // G4
        oscillator2.frequency.setValueAtTime(523.25, audioContext.currentTime + 1.0); // C5
        
        // 平滑的音量变化
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.25, audioContext.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.25, audioContext.currentTime + 0.8);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.2);
        
        oscillator1.start(audioContext.currentTime);
        oscillator2.start(audioContext.currentTime);
        oscillator1.stop(audioContext.currentTime + 1.2);
        oscillator2.stop(audioContext.currentTime + 1.2);
    };
    
    // 选择音效 - 优化版本
    soundEffects.select = () => {
        if (!soundEnabled || !audioContext || !canPlaySound('select')) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 快速上升的频率，创建清脆的选择音效
        oscillator.frequency.setValueAtTime(500, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.05);
        
        // 音量
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    };
    
    // 商店购买音效 - 优化版本
    soundEffects.purchase = () => {
        if (!soundEnabled || !audioContext) return;
        
        // 使用两个振荡器，简化结构
        const oscillator1 = audioContext.createOscillator();
        const oscillator2 = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator1.type = 'triangle';
        oscillator2.type = 'triangle';
        
        oscillator1.connect(gainNode);
        oscillator2.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 主音和和弦音，创建和谐的购买音效
        oscillator1.frequency.setValueAtTime(600, audioContext.currentTime);
        oscillator1.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
        
        oscillator2.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator2.frequency.setValueAtTime(1200, audioContext.currentTime + 0.1);
        
        // 简化音量控制
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator1.start(audioContext.currentTime);
        oscillator2.start(audioContext.currentTime);
        oscillator1.stop(audioContext.currentTime + 0.1);
        oscillator2.stop(audioContext.currentTime + 0.1);
    };
}

// 背景音乐元素
let backgroundMusicElement = null;

// 播放背景音乐 - 优化版本，支持外部音频文件
function playBackgroundMusic() {
    if (!soundEnabled) return;
    
    // 停止当前播放的背景音乐
    if (backgroundMusicElement) {
        backgroundMusicElement.pause();
        backgroundMusicElement = null;
    }
    
    // 尝试加载外部背景音乐文件
    // 注意：请将您的音频文件命名为 bgm.mp3 并放在游戏目录下
    try {
        backgroundMusicElement = new Audio('bgm.mp3');
        backgroundMusicElement.loop = true;
        backgroundMusicElement.volume = 0.3;
        backgroundMusicElement.play().catch(error => {
            console.log('背景音乐播放失败:', error);
            // 如果外部音频播放失败，使用简单的音频生成
            playSimpleBackgroundMusic();
        });
    } catch (error) {
        console.log('创建音频元素失败:', error);
        // 如果创建音频元素失败，使用简单的音频生成
        playSimpleBackgroundMusic();
    }
}

// 简单的背景音乐生成函数（备用）
function playSimpleBackgroundMusic() {
    if (!soundEnabled || !audioContext) return;
    
    // 简化的背景音乐，使用单个振荡器
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // 非常简单的旋律
    oscillator.frequency.setValueAtTime(261.63, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(329.63, audioContext.currentTime + 0.5);
    
    gainNode.gain.setValueAtTime(0.03, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.01, audioContext.currentTime + 1.0);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1.0);
    
    // 循环播放
    setTimeout(() => {
        if (gameRunning && !gamePaused) {
            playSimpleBackgroundMusic();
        }
    }, 1500);
}

// 战机类型定义
const planeTypes = [
      {
          id: 0,
          name: '棉花糖战机',
          width: 110, // 增加30%
          height: 120, // 增加30%
          speed: 6,
          bulletSpeed: 8,
          bulletDamage: 1,
          specialSkill: '彩虹喷射',
          color: '#ffb6c1',
          description: '可爱的棉花糖造型，带有彩虹尾迹'
      },
      {
          id: 1,
          name: '坦克战机',
          width: 120, // 增加30%
          height: 130, // 增加30%
          speed: 3,
          bulletSpeed: 6,
          bulletDamage: 2,
          specialSkill: '高防御',
          color: '#d3d3d3',
          description: '坚固耐用，拥有高生命值'
      },
      {
          id: 2,
          name: '速度战机',
          width: 100, // 增加30%
          height: 110, // 增加30%
          speed: 8,
          bulletSpeed: 10,
          bulletDamage: 1,
          specialSkill: '超音速',
          color: '#e0ffff',
          description: '透明机身，极速飞行'
      },
      {
          id: 3,
          name: '毛绒战机',
          width: 115, // 增加30%
          height: 125, // 增加30%
          speed: 5,
          bulletSpeed: 7,
          bulletDamage: 1,
          specialSkill: '柔软防护',
          color: '#ffc0cb',
          description: '毛绒质感，平衡属性'
      }
  ];
  
  // 玩家飞机
  const player = {
      x: canvas.width / 2 - 55, // 根据默认战机宽度调整，110/2=55
      y: canvas.height - 120, // 根据默认战机高度调整
      width: 110, // 使用默认战机宽度
      height: 120, // 使用默认战机高度
      speed: 5,
      bullets: [],
      bulletSpeed: 8,
      bulletCooldown: 0,
      power: 1,
      shield: false,
      shieldTime: 0,
      specialSkill: null,
      specialSkillCooldown: 0,
      planeType: 0 // 默认使用棉花糖战机
  };

// 敌人数组
let enemies = [];
let enemySpeed = 2;
let enemySpawnRate = 80; // 每80帧生成一个敌人

// 道具数组
let props = [];
let propSpawnRate = 300; // 每300帧生成一个道具

// 对象池管理
class ObjectPool {
    constructor(maxSize, createFn) {
        this.maxSize = maxSize;
        this.createFn = createFn;
        this.pool = [];
    }

    get() {
        if (this.pool.length > 0) {
            return this.pool.pop();
        } else {
            return this.createFn();
        }
    }

    return(obj) {
        if (this.pool.length < this.maxSize) {
            this.pool.push(obj);
        }
    }
}

// Boss子弹数组
let bossBullets = [];
const bossBulletPool = new ObjectPool(50, () => ({
    x: 0,
    y: 0,
    width: 10,
    height: 10,
    speed: 0,
    angle: 0,
    type: '',
    targetX: 0,
    targetY: 0
}));

// 按键状态
const keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    space: false
};

// 爆炸效果数组
let explosions = [];
// 进一步减少爆炸效果池大小
const explosionPool = new ObjectPool(15, () => ({
    x: 0,
    y: 0,
    radius: 0,
    maxRadius: 0,
    color: '',
    alpha: 1,
    life: 20 // 减少生命周期，加快清理
}));

// 粒子系统
let particles = [];
// 进一步减少粒子池大小，降低内存占用和渲染压力
const particlePool = new ObjectPool(20, () => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    alpha: 1,
    life: 0.6, // 进一步减少生命周期，加快清理
    color: '',
    size: 0
}));

// 文字特效数组和对象池
let textEffects = [];
const textEffectPool = new ObjectPool(10, () => ({
    x: 0,
    y: 0,
    text: '',
    alpha: 1,
    life: 60, // 生命周期（帧数）
    vy: -2, // 向上移动速度
    scale: 1,
    color: '#ffffff'
}));



// 玩家子弹对象池
const playerBulletPool = new ObjectPool(50, () => ({
    x: 0,
    y: 0,
    width: 8,
    height: 15,
    speed: 0,
    damage: 1
}));

// 敌人对象池
const enemyPool = new ObjectPool(25, () => ({
    x: -50,
    y: 0,
    width: 0,
    height: 0,
    speed: 0,
    type: 'normal',
    health: 1,
    bullets: [],
    bulletCooldown: 0
}));

// 道具对象池
const propPool = new ObjectPool(15, () => ({
    x: -30,
    y: 0,
    width: 30,
    height: 30,
    speed: 3,
    type: 0,
    name: '',
    icon: '',
    color: '',
    duration: 0
}));

// 简化粒子系统，移除粒子类，直接使用对象池

// 移除棉花糖颗粒类，简化渲染

// 初始化游戏
function initGame() {
    score = 0;
    lives = 3;
    level = selectedLevel;
    power = 1;
    combo = 0;
    lastEnemyTime = 0;
    lastPropTime = 0;
    bossSpawned = false;
    bossHealth = 0;
    bossMaxHealth = 0;
    
    // 应用选中的战机属性
    let planeType;
    // 确保selectedPlane是有效的数字索引
    if (typeof selectedPlane === 'number' && planeTypes[selectedPlane]) {
        planeType = planeTypes[selectedPlane];
    } else {
        // 默认使用第一个战机
        planeType = planeTypes[0];
        selectedPlane = 0;
    }
    
    player.planeType = selectedPlane;
    player.width = planeType.width;
    player.height = planeType.height;
    player.speed = planeType.speed;
    player.bulletSpeed = planeType.bulletSpeed;
    player.specialSkill = planeType.specialSkill;
    
    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - player.height - 10;
    player.bullets = [];
    player.power = 1;
    player.shield = false;
    player.shieldTime = 0;
    player.specialSkillCooldown = 0;
    
    enemies = [];
    props = [];
    bossBullets = [];
    explosions = [];
    particles = [];
    
    // 根据难度设置参数
    switch(difficulty) {
        case 'easy':
            enemySpeed = 1.5;
            enemySpawnRate = 80;
            lives = 4;
            break;
        case 'normal':
            enemySpeed = 2;
            enemySpawnRate = 60;
            lives = 3;
            break;
        case 'hard':
            enemySpeed = 2.5;
            enemySpawnRate = 40;
            lives = 2;
            break;
    }
    
    // 根据关卡调整难度
    enemySpeed += (selectedLevel - 1) * 0.2;
    enemySpawnRate = Math.max(30, enemySpawnRate - (selectedLevel - 1) * 5);
    
    updateUI();
}

// 带选中关卡的游戏开始函数
function startGameWithSelectedLevel() {
    // 获取游戏设置
    soundEnabled = document.getElementById('sound').checked;
    
    // 恢复游戏结束标题
    document.getElementById('gameOverTitle').textContent = '游戏结束';
    document.getElementById('gameOverScreen').style.display = 'none';
    
    initGame();
    gameRunning = true;
    gamePaused = false;
    // 播放进入游戏音效
    if (soundEffects.enterGame) soundEffects.enterGame();
    // 播放背景音乐
    playBackgroundMusic();
    
    // 显示商店物品使用提示和操作提醒
    showStoreItemHints();
    
    gameLoop();
}

// 保存上一次的UI值，用于检测变化
let lastUI = {
    score: 0,
    lives: 0,
    combo: 0,
    level: 0,
    power: 0
};

// 更新UI，只在值变化时更新
function updateUI() {
    // 检查哪些值发生了变化
    const changes = [];
    if (score !== lastUI.score) changes.push('score');
    if (lives !== lastUI.lives) changes.push('lives');
    if (combo !== lastUI.combo) changes.push('combo');
    if (level !== lastUI.level) changes.push('level');
    if (power !== lastUI.power) changes.push('power');
    
    // 只更新变化的值
    if (changes.length > 0) {
        if (changes.includes('score')) {
            document.getElementById('score').textContent = score;
            lastUI.score = score;
        }
        if (changes.includes('lives')) {
            document.getElementById('lives').textContent = lives;
            lastUI.lives = lives;
        }
        if (changes.includes('combo')) {
            document.getElementById('combo').textContent = combo;
            lastUI.combo = combo;
        }
        if (changes.includes('level')) {
            document.getElementById('level').textContent = level;
            lastUI.level = level;
        }
        if (changes.includes('power')) {
            document.getElementById('power').textContent = power;
            lastUI.power = power;
        }
    }
}

// 绘制玩家飞机（根据选择的战机类型）
function drawPlayer() {
    // 使用加载的图片绘制战机
    const img = planeImages[player.planeType];
    
    if (img && img.complete) {
        // 计算图片显示尺寸，保持比例
        const aspectRatio = img.width / img.height;
        let displayWidth = player.width;
        let displayHeight = player.height;
        
        if (img.width > img.height) {
            displayHeight = player.width / aspectRatio;
        } else {
            displayWidth = player.height * aspectRatio;
        }
        
        // 居中绘制图片
        const drawX = player.x + (player.width - displayWidth) / 2;
        const drawY = player.y + (player.height - displayHeight) / 2;
        
        ctx.drawImage(img, drawX, drawY, displayWidth, displayHeight);
    } else {
        // 如果图片未加载完成，使用默认绘制
        ctx.fillStyle = '#00bfff';
        ctx.fillRect(player.x, player.y, player.width, player.height);
        
        // 绘制三角形机翼
        ctx.fillStyle = '#1e90ff';
        ctx.beginPath();
        ctx.moveTo(player.x, player.y + player.height / 2);
        ctx.lineTo(player.x - 15, player.y + player.height / 2 - 15);
        ctx.lineTo(player.x - 15, player.y + player.height / 2 + 15);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(player.x + player.width, player.y + player.height / 2);
        ctx.lineTo(player.x + player.width + 15, player.y + player.height / 2 - 15);
        ctx.lineTo(player.x + player.width + 15, player.y + player.height / 2 + 15);
        ctx.closePath();
        ctx.fill();
    }
    
    // 绘制护盾效果
    if (player.shield) {
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(player.x + player.width / 2, player.y + player.height / 2, Math.max(player.width, player.height) / 2 + 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 20;
        ctx.fillStyle = 'rgba(0, 255, 255, 0.1)';
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

// 绘制敌人飞机（棉花糖风格）
function drawEnemy(enemy) {
    // 普通敌机
    if (enemy.type === 'normal') {
        ctx.fillStyle = '#add8e6';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + 20, 18, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#4682b4';
        ctx.beginPath();
        ctx.ellipse(enemy.x + 5, enemy.y + 30, 12, 25, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(enemy.x + enemy.width - 5, enemy.y + 30, 12, 25, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#1e90ff';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + 5, 12, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制眼睛
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2 - 3, enemy.y + 4, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2 + 3, enemy.y + 4, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2 - 3, enemy.y + 4, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2 + 3, enemy.y + 4, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }
    // 精英敌机
    else if (enemy.type === 'elite') {
        ctx.fillStyle = '#98fb98';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + 25, 22, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#32cd32';
        ctx.beginPath();
        ctx.ellipse(enemy.x + 8, enemy.y + 35, 15, 30, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(enemy.x + enemy.width - 8, enemy.y + 35, 15, 30, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#006400';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + 10, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制眼睛
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2 - 4, enemy.y + 25, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2 + 4, enemy.y + 25, 4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2 - 4, enemy.y + 25, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2 + 4, enemy.y + 25, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 绘制Boss飞机（棉花糖风格）
function drawBoss(boss) {
    ctx.fillStyle = '#ff8c00';
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2, boss.y + 50, 60, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#ff6347';
    ctx.beginPath();
    ctx.ellipse(boss.x + 20, boss.y + 80, 30, 80, -Math.PI / 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(boss.x + boss.width - 20, boss.y + 80, 30, 80, Math.PI / 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#dc143c';
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2, boss.y + 120, 40, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制核心（弱点）
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2, boss.y + 50, 20, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2, boss.y + 50, 25, 0, Math.PI * 2);
    ctx.stroke();
    
    // 绘制眼睛
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2 - 30, boss.y + 40, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2 + 30, boss.y + 40, 15, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2 - 30, boss.y + 40, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2 + 30, boss.y + 40, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制嘴巴
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(boss.x + boss.width / 2, boss.y + 70, 20, 0, Math.PI);
    ctx.stroke();
}

// 绘制子弹（棉花糖风格）
function drawBullets() {
    // 玩家子弹
    player.bullets.forEach(bullet => {
        // 简化子弹渲染，移除复杂发光效果
        ctx.fillStyle = '#00ff7f';
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width / 2, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // Boss子弹
    bossBullets.forEach(bullet => {
        // 简化Boss子弹渲染，移除复杂发光效果
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width / 2, 0, Math.PI * 2);
        ctx.fill();
    });
}

// 绘制道具（棉花糖风格）
function drawProps() {
    props.forEach(prop => {
        // 绘制圆形主体
        ctx.fillStyle = prop.color;
        ctx.beginPath();
        ctx.arc(prop.x + prop.width / 2, prop.y + prop.height / 2, prop.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制图标
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(prop.icon, prop.x + prop.width / 2, prop.y + prop.height / 2);
    });
}

// 绘制爆炸效果
function drawExplosions() {
    // 绘制爆炸
    explosions.forEach(explosion => {
        ctx.save();
        ctx.globalAlpha = explosion.alpha;
        
        ctx.fillStyle = explosion.color;
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    });
    
    // 绘制粒子
    particles.forEach(particle => {
        ctx.save();
        ctx.globalAlpha = particle.alpha;
        ctx.fillStyle = particle.color;
        ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
        ctx.restore();
    });
}

// 绘制文字特效
function drawTextEffects() {
    textEffects.forEach(textEffect => {
        ctx.save();
        ctx.globalAlpha = textEffect.alpha;
        ctx.fillStyle = textEffect.color;
        ctx.font = `bold ${20 * textEffect.scale}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        ctx.fillText(textEffect.text, textEffect.x, textEffect.y);
        ctx.restore();
    });
}

// 绘制Boss生命值条
function drawBossHealthBar() {
    if (bossSpawned && bossHealth > 0) {
        const barWidth = 300;
        const barHeight = 20;
        const barX = canvas.width / 2 - barWidth / 2;
        const barY = 30;
        
        // 背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // 生命值
        const healthWidth = (bossHealth / bossMaxHealth) * barWidth;
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(barX, barY, healthWidth, barHeight);
        
        // 边框
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        // 文字
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`Boss: ${Math.round((bossHealth / bossMaxHealth) * 100)}%`, canvas.width / 2, barY + barHeight / 2 + 3);
    }
}

// 更新玩家位置
function updatePlayer() {
    if (keys.left && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys.right && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
    if (keys.up && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys.down && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }
    
    // 更新护盾时间
    if (player.shield) {
        player.shieldTime--;
        if (player.shieldTime <= 0) {
            player.shield = false;
        }
    }
    
    // 更新特殊技能冷却
    if (player.specialSkillCooldown > 0) {
        player.specialSkillCooldown--;
    }
}

// 生成敌人
function spawnEnemy() {
    const enemyType = Math.random() < 0.8 ? 'normal' : 'elite';
    const enemy = enemyPool.get();
    enemy.x = -50;
    enemy.y = Math.random() * (canvas.height - 80) + 40;
    enemy.width = enemyType === 'normal' ? 40 : 50;
    enemy.height = enemyType === 'normal' ? 45 : 55;
    enemy.speed = enemySpeed + Math.random() * 1;
    enemy.type = enemyType;
    enemy.health = enemyType === 'normal' ? 1 : 3;
    enemy.bullets = [];
    enemy.bulletCooldown = 0;
    enemies.push(enemy);
}

// 生成Boss
function spawnBoss() {
    const boss = {
        x: -150,
        y: canvas.height / 2 - 75,
        width: 150,
        height: 150,
        speed: 1,
        type: 'boss',
        health: 100 * level,
        maxHealth: 100 * level,
        attackPattern: 0,
        attackTimer: 0,
        movePattern: "sinusoidal",
        moveTimer: 0
    };
    enemies.push(boss);
    bossSpawned = true;
    bossHealth = boss.health;
    bossMaxHealth = boss.maxHealth;
    // 播放Boss出现音效
    if (soundEffects.boss) soundEffects.boss();
}

// 更新敌人位置
function updateEnemies() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        // Boss特殊处理
        if (enemy.type === 'boss') {
            updateBoss(enemy, i);
            continue;
        }
        
        enemy.x += enemy.speed;
        
        // 敌人飞出屏幕右侧，回收至对象池
        if (enemy.x > canvas.width) {
            enemies.splice(i, 1);
            enemyPool.return(enemy);
            // 减少生命值
            if (enemy.type === 'elite') {
                lives--;
                updateUI();
                checkGameOver();
            }
        }
        
        // 精英敌机发射子弹
        if (enemy.type === 'elite') {
            enemy.bulletCooldown--;
            if (enemy.bulletCooldown <= 0) {
                enemy.bullets.push({
                    x: enemy.x + enemy.width,
                    y: enemy.y + enemy.height / 2 - 2,
                    width: 10,
                    height: 4,
                    speed: 6
                });
                enemy.bulletCooldown = 120;
            }
            
            // 更新精英敌机子弹
            for (let j = enemy.bullets.length - 1; j >= 0; j--) {
                const bullet = enemy.bullets[j];
                bullet.x += bullet.speed;
                if (bullet.x > canvas.width) {
                    enemy.bullets.splice(j, 1);
                }
            }
        }
    }
}

// 更新Boss
function updateBoss(boss, index) {
    // Boss移动
    boss.moveTimer++;
    boss.y = canvas.height / 2 - boss.height / 2 + Math.sin(boss.moveTimer / 50) * (canvas.height / 2 - boss.height / 2);
    
    if (boss.x < 50) {
        boss.x += boss.speed;
    }
    
    // Boss攻击
    boss.attackTimer++;
    if (boss.attackTimer >= 100) {
        boss.attackPattern = (boss.attackPattern + 1) % 3;
        boss.attackTimer = 0;
    }
    
    switch (boss.attackPattern) {
        case 0:
            // 弹幕攻击
            if (boss.attackTimer % 5 === 0) {
                const angle = Math.PI / 8;
                for (let i = -3; i <= 3; i++) {
                    const bullet = bossBulletPool.get();
                    bullet.x = boss.x + boss.width / 2 - 5;
                    bullet.y = boss.y + boss.height / 2;
                    bullet.width = 10;
                    bullet.height = 10;
                    bullet.speed = 5;
                    bullet.angle = Math.PI / 2 + i * angle;
                    bullet.type = '';
                    bossBullets.push(bullet);
                }
            }
            break;
        case 1:
            // 激光攻击
            if (boss.attackTimer === 50) {
                // 发射激光
                for (let i = 0; i < 2; i++) {
                    const bullet = bossBulletPool.get();
                    bullet.x = boss.x + boss.width / 2;
                    bullet.y = boss.y + (i + 1) * (boss.height / 3) - 15;
                    bullet.width = 100;
                    bullet.height = 30;
                    bullet.speed = 8;
                    bullet.type = 'laser';
                    bullet.angle = 0;
                    bossBullets.push(bullet);
                }
            }
            break;
        case 2:
            // 导弹攻击
            if (boss.attackTimer % 20 === 0) {
                const bullet = bossBulletPool.get();
                bullet.x = boss.x + boss.width / 2 - 5;
                bullet.y = boss.y + boss.height / 2;
                bullet.width = 10;
                bullet.height = 10;
                bullet.speed = 4;
                bullet.type = 'homing';
                bullet.targetX = player.x + player.width / 2;
                bullet.targetY = player.y + player.height / 2;
                bullet.angle = 0;
                bossBullets.push(bullet);
            }
            break;
    }
    
    // 更新Boss生命值
    bossHealth = boss.health;
    
    // Boss死亡
    if (boss.health <= 0) {
        enemies.splice(index, 1);
        bossSpawned = false;
        
        // 生成爆炸效果
        createExplosion(boss.x + boss.width / 2, boss.y + boss.height / 2, '#ff69b4', 80);
        
        // 增加分数和等级
        score += 500;
        level++;
        
        // 升级效果
        if (level % 2 === 0 && power < 5) {
            power++;
            player.power = power;
        }
        
        updateUI();
        
        // 增加敌人速度和生成率
        enemySpeed += 0.5;
        if (enemySpawnRate > 20) {
            enemySpawnRate -= 5;
        }
    }
}

// 更新Boss子弹
function updateBossBullets() {
    for (let i = bossBullets.length - 1; i >= 0; i--) {
        const bullet = bossBullets[i];
        if (bullet.type === 'homing') {
            // 跟踪导弹
            const dx = bullet.targetX - bullet.x;
            const dy = bullet.targetY - bullet.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            bullet.x += (dx / distance) * bullet.speed;
            bullet.y += (dy / distance) * bullet.speed;
        } else if (bullet.angle !== undefined) {
            // 弹幕子弹，根据角度移动
            bullet.x += Math.cos(bullet.angle) * bullet.speed;
            bullet.y += Math.sin(bullet.angle) * bullet.speed;
        } else {
            // 普通子弹和激光
            bullet.x += bullet.speed;
        }
        
        // 子弹飞出屏幕，回收至对象池
        if (bullet.x > canvas.width + 100 || bullet.x < -100 || bullet.y > canvas.height + 100 || bullet.y < -100) {
            bossBullets.splice(i, 1);
            bossBulletPool.return(bullet);
        }
    }
}

// 发射子弹
function fireBullet(direction = 'up') {
    if (player.bulletCooldown === 0) {
        const baseX = player.x + player.width / 2;
        const baseY = player.y + player.height / 2;
        const bulletSpeed = player.bulletSpeed;
        
        // 复用子弹创建逻辑，减少重复代码
        const createBullet = (offsetX = 0, offsetY = 0, damage = 1) => {
            const bullet = playerBulletPool.get();
            bullet.x = baseX + offsetX - 4; // 居中
            bullet.y = baseY + offsetY - 4; // 居中
            bullet.width = 8; // 增大子弹宽度
            bullet.height = 8; // 改为正方形
            bullet.damage = damage;
            
            // 根据方向设置速度分量
            switch(direction) {
                case 'up':
                    bullet.vx = 0;
                    bullet.vy = -bulletSpeed;
                    break;
                case 'down':
                    bullet.vx = 0;
                    bullet.vy = bulletSpeed;
                    break;
                case 'left':
                    bullet.vx = -bulletSpeed;
                    bullet.vy = 0;
                    break;
                case 'right':
                    bullet.vx = bulletSpeed;
                    bullet.vy = 0;
                    break;
                case 'up-left':
                    bullet.vx = -bulletSpeed * 0.7;
                    bullet.vy = -bulletSpeed * 0.7;
                    break;
                case 'up-right':
                    bullet.vx = bulletSpeed * 0.7;
                    bullet.vy = -bulletSpeed * 0.7;
                    break;
                case 'down-left':
                    bullet.vx = -bulletSpeed * 0.7;
                    bullet.vy = bulletSpeed * 0.7;
                    break;
                case 'down-right':
                    bullet.vx = bulletSpeed * 0.7;
                    bullet.vy = bulletSpeed * 0.7;
                    break;
                default:
                    bullet.vx = 0;
                    bullet.vy = -bulletSpeed;
            }
            
            player.bullets.push(bullet);
        };
        
        // 根据火力等级发射不同数量的子弹
        switch (player.power) {
            case 1:
                createBullet();
                break;
            case 2:
                createBullet(-6, 0);
                createBullet(6, 0);
                break;
            default: // power >= 3
                createBullet(-10, 0);
                createBullet(0, 0, 2); // 中间子弹伤害更高
                createBullet(10, 0);
                break;
        }
        
        player.bulletCooldown = player.fastShoot ? 10 : 15; // 根据是否有快速射击效果调整冷却时间
        
        // 播放射击音效（添加节流，避免频繁播放）
        if (soundEffects.shoot) {
            soundEffects.shoot();
        }
    }
}

// 更新子弹
function updateBullets() {
    // 更新玩家子弹
    for (let i = player.bullets.length - 1; i >= 0; i--) {
        const bullet = player.bullets[i];
        bullet.x += bullet.vx; // 使用水平速度分量
        bullet.y += bullet.vy; // 使用垂直速度分量
        
        // 子弹飞出屏幕任意方向，回收至对象池
        if (bullet.y < -bullet.height || 
            bullet.y > canvas.height || 
            bullet.x < -bullet.width || 
            bullet.x > canvas.width) {
            player.bullets.splice(i, 1);
            playerBulletPool.return(bullet);
        }
    }
    
    // 更新Boss子弹
    updateBossBullets();
    
    // 更新子弹冷却
    if (player.bulletCooldown > 0) {
        player.bulletCooldown--;
    }
}

// 生成道具
function spawnProp() {
    const propTypes = [
        { id: 0, name: '火力增强', icon: '🚀', color: '#ff8c00', duration: 1500 },
        { id: 1, name: '护盾', icon: '🛡️', color: '#00ffff', duration: 1000 },
        { id: 2, name: '炸弹', icon: '💣', color: '#ff0000', duration: 0 },
        { id: 3, name: '生命恢复', icon: '❤️', color: '#ff1493', duration: 0 },
        { id: 4, name: '得分翻倍', icon: '⭐', color: '#ffff00', duration: 2000 }
    ];
    
    const propType = propTypes[Math.floor(Math.random() * propTypes.length)];
    const prop = propPool.get();
    prop.x = -30;
    prop.y = Math.random() * (canvas.height - 60) + 30;
    prop.width = 30;
    prop.height = 30;
    prop.speed = 3;
    prop.type = propType.id;
    prop.name = propType.name;
    prop.icon = propType.icon;
    prop.color = propType.color;
    prop.duration = propType.duration;
    props.push(prop);
}

// 更新道具
function updateProps() {
    for (let i = props.length - 1; i >= 0; i--) {
        const prop = props[i];
        prop.x += prop.speed;
        
        // 道具飞出屏幕右侧，回收至对象池
        if (prop.x > canvas.width) {
            props.splice(i, 1);
            propPool.return(prop);
        }
    }
}

// 创建爆炸效果
function createExplosion(x, y, color, radius) {
    // 限制爆炸效果数量，避免过多同时渲染
    if (explosions.length >= 15) {
        return; // 达到最大数量，跳过创建新爆炸效果
    }
    
    const explosion = explosionPool.get();
    explosion.x = x;
    explosion.y = y;
    explosion.radius = 0;
    explosion.maxRadius = radius;
    explosion.color = color;
    explosion.alpha = 1;
    explosion.life = 20; // 减少生命周期，加快清理
    explosions.push(explosion);
    
    // 创建爆炸粒子（进一步减少数量并严格限制总数量）
    const maxParticles = 20; // 进一步减少最大粒子数
    const particlesToCreate = Math.min(2, maxParticles - particles.length); // 只创建2个粒子
    for (let i = 0; i < particlesToCreate; i++) {
        const particle = particlePool.get();
        particle.x = x;
        particle.y = y;
        particle.vx = (Math.random() - 0.5) * 3; // 减少速度，减少运动计算
        particle.vy = (Math.random() - 0.5) * 3;
        particle.alpha = 1;
        particle.life = 0.6; // 进一步减少生命周期，加快清理
        particle.color = color;
        particle.size = Math.random() * 2 + 1; // 减少粒子大小，降低渲染开销
        particles.push(particle);
    }
    
    // 播放爆炸音效（添加节流，避免频繁播放）
    if (soundEffects.explosion && !explosion.soundPlayed) {
        soundEffects.explosion();
        explosion.soundPlayed = true;
    }
}

// 创建文字特效
function createTextEffect(x, y, text = '真棒!') {
    // 限制文字特效数量，避免过多同时渲染
    if (textEffects.length >= 5) {
        return;
    }
    
    const textEffect = textEffectPool.get();
    textEffect.x = x;
    textEffect.y = y;
    textEffect.text = text;
    textEffect.alpha = 1;
    textEffect.life = 60; // 生命周期（帧数）
    textEffect.vy = -2; // 向上移动速度
    textEffect.scale = 1;
    
    // 根据文字类型设置不同颜色
    switch(text) {
        case '真棒!':
            textEffect.color = '#ffff00'; // 黄色
            break;
        case '暴击!':
            textEffect.color = '#ff0000'; // 红色
            break;
        case '连击!':
            textEffect.color = '#00ffff'; // 青色
            break;
        default:
            textEffect.color = '#ffffff'; // 白色
    }
    
    textEffects.push(textEffect);
}

// 更新爆炸效果
function updateExplosions() {
    // 更新爆炸
    for (let i = explosions.length - 1; i >= 0; i--) {
        const explosion = explosions[i];
        explosion.radius += explosion.maxRadius / explosion.life;
        explosion.alpha -= 1 / explosion.life;
        explosion.life--;
        
        if (explosion.life <= 0) {
            // 重置爆炸对象状态，确保下次复用前状态正确
            explosion.radius = 0;
            explosion.alpha = 1;
            explosion.soundPlayed = false;
            
            // 回收爆炸对象到对象池
            explosions.splice(i, 1);
            explosionPool.return(explosion);
        }
    }
    
    // 更新粒子
    for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        // 批量更新粒子，减少循环次数
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 0.03; // 增加减少量，加快粒子消失
        particle.alpha = particle.life;
        
        if (particle.life <= 0) {
            // 重置粒子对象状态
            particle.vx = 0;
            particle.vy = 0;
            particle.alpha = 1;
            particle.size = 0;
            
            // 回收粒子对象到对象池
            particles.splice(i, 1);
            particlePool.return(particle);
        }
    }
}

// 更新文字特效
function updateTextEffects() {
    for (let i = textEffects.length - 1; i >= 0; i--) {
        const textEffect = textEffects[i];
        
        // 更新位置和透明度
        textEffect.y += textEffect.vy;
        textEffect.alpha = textEffect.life / 60; // 线性衰减透明度
        textEffect.life--;
        
        if (textEffect.life <= 0) {
            // 回收文字特效对象到对象池
            textEffects.splice(i, 1);
            textEffectPool.return(textEffect);
        }
    }
}

// 碰撞检测 - 高度优化版本
function checkCollisions() {
    // 1. 玩家子弹与敌人的碰撞（进一步优化版本）
    // 只保留活跃的子弹和敌人，减少循环次数
    let bulletIndex = player.bullets.length;
    while (bulletIndex--) {
        const bullet = player.bullets[bulletIndex];
        
        // 子弹超出屏幕范围，直接移除
        if (bullet.y < -bullet.height || bullet.x < -bullet.width || bullet.x > canvas.width) {
            player.bullets.splice(bulletIndex, 1);
            playerBulletPool.return(bullet);
            continue;
        }
        
        let enemyIndex = enemies.length;
        let hit = false;
        
        while (enemyIndex-- && !hit) {
            const enemy = enemies[enemyIndex];
            
            // 快速AABB检测，排除明显不碰撞的情况
            if (bullet.y + bullet.height < enemy.y || 
                bullet.y > enemy.y + enemy.height || 
                bullet.x + bullet.width < enemy.x || 
                bullet.x > enemy.x + enemy.width) {
                continue;
            }
            
            if (enemy.type === 'boss') {
                // Boss碰撞检测，只有核心区域可被击中
                const coreX = enemy.x + enemy.width / 2;
                const coreY = enemy.y + 50;
                const coreRadius = 20;
                
                // 使用平方距离避免开方运算
                const dx = bullet.x + bullet.width / 2 - coreX;
                const dy = bullet.y + bullet.height / 2 - coreY;
                const distanceSquared = dx * dx + dy * dy;
                const collisionDistanceSquared = (coreRadius + bullet.width / 2) * (coreRadius + bullet.width / 2);
                
                if (distanceSquared < collisionDistanceSquared) {
                    hit = true;
                    enemy.health -= bullet.damage;
                    
                    // 生成爆炸效果（减少粒子数量）
                    createExplosion(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, '#ff0000', 10);
                    
                    // 增加分数和连击
                    score += 10;
                    combo++;
                    
                    // 检查Boss是否死亡
                    if (enemy.health <= 0) {
                        enemies.splice(enemyIndex, 1);
                        enemyPool.return(enemy);
                    }
                }
            } else {
                // 普通敌人碰撞检测 - 简化版
                if (bullet.x < enemy.x + enemy.width &&
                    bullet.x + bullet.width > enemy.x &&
                    bullet.y < enemy.y + enemy.height &&
                    bullet.y + bullet.height > enemy.y) {
                    hit = true;
                    enemy.health -= bullet.damage;
                    
                    // 敌人死亡
                    if (enemy.health <= 0) {
                        // 生成爆炸效果（减少粒子数量）
                        createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ffb6c1', 25);
                        
                        // 增加分数和连击
                        score += enemy.type === 'normal' ? 10 : 50;
                        combo++;
                        
                        // 生成文字特效
                        createTextEffect(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '真棒!');
                        
                        // 连击效果 - 简化版，只保留最核心的效果
                        if (combo === 10) {
                            // 短暂无敌
                            player.shield = true;
                            player.shieldTime = 300;
                            createTextEffect(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '连击!');
                        } 
                        
                        // 移除并回收敌人
                        enemies.splice(enemyIndex, 1);
                        enemyPool.return(enemy);
                    }
                }
            }
            
            if (hit) {
                // 移除并回收子弹
                player.bullets.splice(bulletIndex, 1);
                playerBulletPool.return(bullet);
            }
        }
    }
    
    // 子弹和敌人在碰撞检测中已直接移除和回收，无需批量处理
    
    // 2. 玩家与敌人的碰撞（优化版本）
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        if (enemy.type === 'boss') continue;
        
        // 快速AABB检测
        if (player.x + player.width < enemy.x || 
            player.x > enemy.x + enemy.width || 
            player.y + player.height < enemy.y || 
            player.y > enemy.y + enemy.height) {
            continue;
        }
        
        if (!player.shield) {
            // 生成爆炸效果（减少粒子数量）
            createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ff69b4', 40);
            
            // 减少生命值
            lives--;
            combo = 0;
            updateUI();
            checkGameOver();
        } else {
            // 护盾抵消伤害
            player.shield = false;
            
            // 生成爆炸效果（减少粒子数量）
            createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#00ffff', 30);
        }
        
        // 移除并回收敌人至对象池
        enemies.splice(i, 1);
        enemyPool.return(enemy);
    }
    
    // 3. 玩家与Boss子弹的碰撞（优化版本）
    const bossBulletsToRemove = [];
    for (let i = 0; i < bossBullets.length; i++) {
        const bullet = bossBullets[i];
        
        // 快速AABB检测
        if (player.x + player.width < bullet.x || 
            player.x > bullet.x + bullet.width || 
            player.y + player.height < bullet.y || 
            player.y > bullet.y + bullet.height) {
            continue;
        }
        
        if (!player.shield) {
            // 减少生命值
            lives--;
            combo = 0;
            updateUI();
            checkGameOver();
        } else {
            // 护盾抵消伤害
            player.shield = false;
        }
        
        bossBulletsToRemove.push(i);
    }
    
    // 批量移除和回收Boss子弹
    for (let i = bossBulletsToRemove.length - 1; i >= 0; i--) {
        const bullet = bossBullets[bossBulletsToRemove[i]];
        bossBullets.splice(bossBulletsToRemove[i], 1);
        bossBulletPool.return(bullet);
    }
    
    // 4. 玩家与道具的碰撞（优化版本）
    const propsToRemove = [];
    for (let i = 0; i < props.length; i++) {
        const prop = props[i];
        
        // 快速AABB检测
        if (player.x + player.width < prop.x || 
            player.x > prop.x + prop.width || 
            player.y + player.height < prop.y || 
            player.y > prop.y + prop.height) {
            continue;
        }
        
        // 道具效果
        applyPropEffect(prop);
        
        // 播放道具拾取音效
        if (soundEffects.powerup) soundEffects.powerup();
        
        // 生成爆炸效果（减少粒子数量）
        createExplosion(prop.x + prop.width / 2, prop.y + prop.height / 2, prop.color, 25);
        
        propsToRemove.push(i);
    }
    
    // 批量移除和回收道具
    for (let i = propsToRemove.length - 1; i >= 0; i--) {
        const prop = props[propsToRemove[i]];
        props.splice(propsToRemove[i], 1);
        propPool.return(prop);
    }
}

// 应用道具效果
function applyPropEffect(prop) {
    switch(prop.type) {
        case 0: // 火力增强
            if (power < 5) {
                power++;
                player.power = power;
                updateUI();
            }
            break;
        case 1: // 护盾
            player.shield = true;
            player.shieldTime = prop.duration;
            break;
        case 2: // 炸弹
            clearAllEnemies();
            break;
        case 3: // 生命恢复
            if (lives < 5) {
                lives++;
                updateUI();
            }
            break;
        case 4: // 得分翻倍
            // 实现得分翻倍逻辑
            const originalScore = score;
            setTimeout(() => {
                // 恢复正常得分
            }, prop.duration * 16.67); // 转换为毫秒
            break;
    }
}

// 全屏清敌
function clearAllEnemies() {
    enemies.forEach((enemy, index) => {
        if (enemy.type !== 'boss') {
            // 生成爆炸效果
            createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ff69b4', 40);
            
            // 增加分数
            score += enemy.type === 'normal' ? 10 : 50;
        }
    });
    
    // 过滤掉非Boss敌人
    enemies = enemies.filter(enemy => enemy.type === 'boss');
    
    // 清空所有子弹
    player.bullets = [];
    bossBullets = [];
    
    updateUI();
}

// 显示胜利特效
function showVictoryEffect() {
    const victoryEffect = document.getElementById('victoryEffect');
    victoryEffect.style.display = 'block';
    
    // 震动屏幕
    screenShake(500, 5);
    
    // 3秒后隐藏特效
    setTimeout(() => {
        victoryEffect.style.display = 'none';
    }, 3000);
}

// 显示失败特效
function showDefeatEffect() {
    const defeatEffect = document.getElementById('defeatEffect');
    defeatEffect.style.display = 'block';
    
    // 震动屏幕
    screenShake(1000, 8);
    
    // 3秒后隐藏特效
    setTimeout(() => {
        defeatEffect.style.display = 'none';
    }, 3000);
}

// 屏幕震动效果
function screenShake(duration, intensity) {
    const container = document.querySelector('.container');
    const originalTransform = container.style.transform;
    let startTime = Date.now();
    let animationFrame;
    
    function shake() {
        let elapsed = Date.now() - startTime;
        if (elapsed < duration) {
            let x = Math.random() * intensity * 2 - intensity;
            let y = Math.random() * intensity * 2 - intensity;
            container.style.transform = `translate(${x}px, ${y}px)`;
            animationFrame = requestAnimationFrame(shake);
        } else {
            container.style.transform = originalTransform;
        }
    }
    
    shake();
}

// 检查游戏是否结束
function checkGameOver() {
    if (lives <= 0) {
        gameRunning = false;
        // 播放失败音效
        if (soundEffects.defeat) soundEffects.defeat();
        
        // 显示失败特效
        showDefeatEffect();
        
        document.getElementById('finalScore').textContent = score;
        
        // 保存最高记录
        const highScore = localStorage.getItem('highScore') || 0;
        if (score > highScore) {
            localStorage.setItem('highScore', score);
            // 更新游戏结束标题为胜利
            document.getElementById('gameOverTitle').textContent = '恭喜！新纪录！';
        } else {
            // 设置鼓舞性的游戏结束标题
            document.getElementById('gameOverTitle').textContent = '再接再励';
        }
        document.getElementById('highScore').textContent = localStorage.getItem('highScore');
        
        // 延迟显示游戏结束界面
        setTimeout(() => {
            document.getElementById('gameOverScreen').style.display = 'block';
        }, 1500);
    }
}

// 检查游戏胜利条件
function checkVictory() {
    // 如果当前关卡完成（例如击败Boss或达到特定分数）
    if (bossSpawned && enemies.length === 0) {
        gameRunning = false;
        // 播放胜利音效
        if (soundEffects.victory) soundEffects.victory();
        
        // 显示胜利特效
        showVictoryEffect();
        
        // 保存最高记录
        const highScore = localStorage.getItem('highScore') || 0;
        if (score > highScore) {
            localStorage.setItem('highScore', score);
        }
        document.getElementById('highScore').textContent = localStorage.getItem('highScore');
        
        // 显示胜利信息（暂时使用游戏结束界面）
        document.getElementById('finalScore').textContent = score;
        document.getElementById('gameOverTitle').textContent = '恭喜通关！';
        
        // 延迟显示游戏结束界面
        setTimeout(() => {
            document.getElementById('gameOverScreen').style.display = 'block';
        }, 1500);
        
        // 重置Boss状态
        bossSpawned = false;
    }
}

// 游戏主循环
function gameLoop(timestamp) {
    if (!gameRunning) return;
    if (gamePaused) {
        requestAnimationFrame(gameLoop);
        return;
    }
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 更新游戏状态
    updatePlayer();
    
    // 生成敌人（限制最大数量）
    lastEnemyTime++;
    if (lastEnemyTime % enemySpawnRate === 0 && enemies.length < 4) { // 进一步减少敌人数量，从6减少到4
        spawnEnemy();
    }
    
    // 每10级生成Boss
    if (level % 10 === 0 && !bossSpawned && enemies.length === 0) {
        spawnBoss();
    }
    
    // 生成道具
    lastPropTime++;
    if (lastPropTime % propSpawnRate === 0 && props.length < 3) { // 限制道具数量
        spawnProp();
    }
    
    // 移除棉花糖颗粒生成和更新，简化游戏逻辑
    
    updateEnemies();
    updateBullets();
    updateProps();
    updateExplosions();
    updateTextEffects(); // 更新文字特效
    checkCollisions();
    
    // 检查胜利条件
    checkVictory();
    
    // 发射子弹
    if (keys.space) {
        fireBullet();
    }
    
    // 绘制游戏元素 - 优化绘制顺序，减少状态切换
    
    drawPlayer();
    
    // 优化敌人绘制
    if (enemies.length > 0) {
        ctx.save();
        enemies.forEach(drawEnemy);
        ctx.restore();
    }
    
    drawBullets();
    
    // 优化道具绘制
    if (props.length > 0) {
        ctx.save();
        drawProps();
        ctx.restore();
    }
    
    // 优化爆炸效果绘制
    if (explosions.length > 0 || particles.length > 0) {
        ctx.save();
        drawExplosions();
        ctx.restore();
    }
    
    // 绘制文字特效
    if (textEffects.length > 0) {
        ctx.save();
        drawTextEffects();
        ctx.restore();
    }
    
    drawBossHealthBar();
    
    // 更新UI（只在每一帧结束时更新一次）
    updateUI();
    
    // 继续游戏循环
    requestAnimationFrame(gameLoop);
}

// 开始游戏
function startGame() {
    // 获取游戏设置
    soundEnabled = document.getElementById('sound').checked;
    
    // 恢复游戏结束标题
    document.getElementById('gameOverTitle').textContent = '游戏结束';
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('gameOverScreen').style.display = 'none';
    document.getElementById('pauseScreen').style.display = 'none';
    document.getElementById('storeScreen').style.display = 'none';
    
    // 完全重置游戏状态
    initGame();
    
    // 应用商店购买的物品
    if (storeItems['extra-life'] > 0) {
        lives += storeItems['extra-life'];
        storeItems['extra-life'] = 0;
    }
    if (storeItems['shield']) {
        player.shield = true;
        player.shieldTime = 300;
        storeItems['shield'] = false;
    }
    if (storeItems['power-up']) {
        power += 1;
        player.power = Math.min(player.power + 1, 5);
        storeItems['power-up'] = false;
    }
    if (storeItems['invincibility']) {
        player.shield = true;
        player.shieldTime = 300; // 5秒无敌（60帧/秒）
        storeItems['invincibility'] = false;
    }
    if (storeItems['fast-shoot']) {
        player.bulletCooldown = 10; // 减少子弹冷却时间
        storeItems['fast-shoot'] = false;
    }
    
    gameRunning = true;
    gamePaused = false;
    
    // 播放进入游戏音效
    if (soundEffects.enterGame) soundEffects.enterGame();
    // 播放背景音乐
    playBackgroundMusic();
    
    // 确保游戏循环重新开始
    requestAnimationFrame(gameLoop);
}

// 暂停游戏
function pauseGame() {
    gamePaused = !gamePaused;
    document.getElementById('pauseBtn').textContent = gamePaused ? '继续' : '暂停';
    
    if (gamePaused) {
        // 暂停时停止背景音乐和所有音效
        if (backgroundMusic) {
            // 如果背景音乐是函数形式，我们无法直接停止，所以通过设置soundEnabled为false来防止新的音效播放
            soundEnabled = false;
        }
        document.getElementById('pauseScreen').style.display = 'block';
    } else {
        // 恢复时重新启用音效
        soundEnabled = true;
        // 播放背景音乐
        playBackgroundMusic();
        document.getElementById('pauseScreen').style.display = 'none';
    }
}

// 继续游戏
function resumeGame() {
    gamePaused = false;
    document.getElementById('pauseBtn').textContent = '暂停';
    document.getElementById('pauseScreen').style.display = 'none';
    // 恢复时重新启用音效
    soundEnabled = true;
    // 播放背景音乐
    playBackgroundMusic();
    // 确保游戏循环继续运行
    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}

// 重试当前关卡
function retryGame() {
    gamePaused = false;
    document.getElementById('pauseBtn').textContent = '暂停';
    document.getElementById('pauseScreen').style.display = 'none';
    // 重置游戏状态，使用当前关卡和难度重新开始
    initGame();
    gameRunning = true;
    // 播放进入游戏音效
    if (soundEffects.enterGame) soundEffects.enterGame();
    // 播放背景音乐
    playBackgroundMusic();
    gameLoop();
}

// 返回主菜单
function returnToMenu() {
    gameRunning = false;
    document.getElementById('pauseScreen').style.display = 'none';
    document.getElementById('gameOverScreen').style.display = 'none';
    document.getElementById('planeSelectScreen').style.display = 'none';
    document.getElementById('levelSelectScreen').style.display = 'none';
    // 显示主菜单
    document.getElementById('startScreen').style.display = 'block';
}

// 键盘事件监听
document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowLeft':
            keys.left = true;
            break;
        case 'ArrowRight':
            keys.right = true;
            break;
        case 'ArrowUp':
            keys.up = true;
            break;
        case 'ArrowDown':
            keys.down = true;
            break;
        case ' ':
            keys.space = true;
            e.preventDefault(); // 防止页面滚动
            break;
        case 'p':
        case 'P':
            if (gameRunning) {
                pauseGame();
            }
            break;
        // 方向射击控制 - 只有在自由模式下才可用
        case 'w':
        case 'W':
            if (gameRunning && !gamePaused && bulletDirectionMode === 'free') {
                fireBullet('up');
            }
            break;
        case 's':
        case 'S':
            if (gameRunning && !gamePaused && bulletDirectionMode === 'free') {
                fireBullet('down');
            }
            break;
        case 'a':
        case 'A':
            if (gameRunning && !gamePaused && bulletDirectionMode === 'free') {
                fireBullet('left');
            }
            break;
        case 'd':
        case 'D':
            if (gameRunning && !gamePaused && bulletDirectionMode === 'free') {
                fireBullet('right');
            }
            break;
        case 'q':
        case 'Q':
            if (gameRunning && !gamePaused && bulletDirectionMode === 'free') {
                fireBullet('up-left');
            }
            break;
        case 'e':
        case 'E':
            if (gameRunning && !gamePaused && bulletDirectionMode === 'free') {
                fireBullet('up-right');
            }
            break;
        case 'z':
        case 'Z':
            if (gameRunning && !gamePaused && bulletDirectionMode === 'free') {
                fireBullet('down-left');
            }
            break;
        case 'x':
        case 'X':
            if (gameRunning && !gamePaused && bulletDirectionMode === 'free') {
                fireBullet('down-right');
            }
            break;
        case 'n':
        case 'N':
            if (gameRunning && !gamePaused && storeItems['nuke'] > 0) {
                // 使用核弹，清除屏幕上的所有敌人
                storeItems['nuke'] -= 1;
                enemies.forEach(enemy => {
                    // 给玩家加分
                    score += 100;
                    // 创建爆炸效果
                    createExplosion(enemy.x, enemy.y, enemy.width, enemy.height);
                    // 播放爆炸音效
                    if (soundEffects.explosion) soundEffects.explosion();
                });
                enemies = [];
                // 更新商店显示
                updateStoreDisplay();
                // 更新UI
                updateUI();
                // 显示提示
                displayHint('💣 核弹已使用，所有敌人被清除！');
            }
            break;
    }
});

document.addEventListener('keyup', (e) => {
    switch(e.key) {
        case 'ArrowLeft':
            keys.left = false;
            break;
        case 'ArrowRight':
            keys.right = false;
            break;
        case 'ArrowUp':
            keys.up = false;
            break;
        case 'ArrowDown':
            keys.down = false;
            break;
        case ' ':
            keys.space = false;
            break;
    }
});

// 触摸控制支持
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    e.preventDefault();
});

canvas.addEventListener('touchmove', (e) => {
    if (!gameRunning || gamePaused) return;
    
    const touchX = e.touches[0].clientX;
    const touchY = e.touches[0].clientY;
    const deltaX = touchX - touchStartX;
    const deltaY = touchY - touchStartY;
    
    // 更新玩家位置
    player.x += deltaX * 0.1;
    player.y += deltaY * 0.1;
    
    // 边界检查
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
    
    touchStartX = touchX;
    touchStartY = touchY;
    e.preventDefault();
});

canvas.addEventListener('touchend', (e) => {
    // 触摸结束时发射子弹
    if (gameRunning && !gamePaused) {
        fireBullet();
    }
    e.preventDefault();
});

// 鼠标控制支持
canvas.addEventListener('mousemove', (e) => {
    if (!gameRunning || gamePaused) return;
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // 更新玩家位置，添加平滑跟随效果
    player.x += (mouseX - player.x - player.width / 2) * 0.1;
    player.y += (mouseY - player.y - player.height / 2) * 0.1;
    
    // 边界检查
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
});

canvas.addEventListener('mousedown', (e) => {
    if (gameRunning && !gamePaused) {
        fireBullet();
    }
});

// 鼠标持续发射子弹
let mouseDown = false;

canvas.addEventListener('mousedown', (e) => {
    mouseDown = true;
    if (gameRunning && !gamePaused) {
        fireBullet();
        // 持续发射
        const shootInterval = setInterval(() => {
            if (mouseDown && gameRunning && !gamePaused) {
                fireBullet();
            } else {
                clearInterval(shootInterval);
            }
        }, 100);
    }
});

canvas.addEventListener('mouseup', (e) => {
    mouseDown = false;
});

canvas.addEventListener('mouseleave', (e) => {
    mouseDown = false;
});

// 按钮事件监听
// 移除startBtn事件监听，因为该按钮已删除
document.getElementById('pauseBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    pauseGame();
});
document.getElementById('resumeBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    resumeGame();
});
document.getElementById('restartBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    retryGame();
});
document.getElementById('menuBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    returnToMenu();
});
document.getElementById('gameOverRestartBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    startGame();
});
document.getElementById('gameOverPlaneSelectBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    document.getElementById('gameOverScreen').style.display = 'none';
    document.getElementById('planeSelectScreen').style.display = 'block';
});
document.getElementById('gameOverLevelSelectBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    document.getElementById('gameOverScreen').style.display = 'none';
    document.getElementById('levelSelectScreen').style.display = 'block';
});
document.getElementById('gameOverMenuBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    returnToMenu();
});

// 战机选择页面事件监听
const planeSelectBtn = document.getElementById('planeSelectBtn');
if (planeSelectBtn) {
    planeSelectBtn.addEventListener('click', () => {
        document.getElementById('levelSelectScreen').style.display = 'none';
        document.getElementById('planeSelectScreen').style.display = 'block';
        // 播放选择音效
        if (soundEffects.select) soundEffects.select();
    });
}

// 修复按钮ID：planeBackBtn -> planeSelectBackBtn
const planeSelectBackBtn = document.getElementById('planeSelectBackBtn');
if (planeSelectBackBtn) {
    planeSelectBackBtn.addEventListener('click', () => {
        if (soundEffects.select) soundEffects.select();
        document.getElementById('planeSelectScreen').style.display = 'none';
        document.getElementById('levelSelectScreen').style.display = 'block';
    });
}

// 战机选择
document.querySelectorAll('.plane-option').forEach(option => {
    option.addEventListener('click', () => {
        // 移除其他选项的活动状态
        document.querySelectorAll('.plane-option').forEach(opt => opt.classList.remove('active'));
        // 添加当前选项的活动状态
        option.classList.add('active');
        // 播放选择音效
        if (soundEffects.select) soundEffects.select();
        // 设置选中的战机 - 将字符串转换为数字索引
        const planeKey = option.dataset.plane;
        // 创建战机类型映射
        const planeTypeMap = {
            'normal': 0,
            'speed': 1,
            'power': 2,
            'tank': 3
        };
        selectedPlane = planeTypeMap[planeKey] || 0;
        // 获取战机名称
        const planeName = option.querySelector('h3').textContent;
        const selectedPlaneElement = document.getElementById('selectedPlane');
        if (selectedPlaneElement) {
            selectedPlaneElement.textContent = planeName;
        }
        
        // 直接跳转到关卡和难度选择页面
        setTimeout(() => {
            document.getElementById('planeSelectScreen').style.display = 'none';
            document.getElementById('levelSelectScreen').style.display = 'block';
        }, 200);
    });
});

// 确认战机选择
document.getElementById('confirmPlaneBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    document.getElementById('planeSelectScreen').style.display = 'none';
    document.getElementById('levelSelectScreen').style.display = 'block';
});

// 初始化默认选中战机
document.addEventListener('DOMContentLoaded', () => {
    // 默认选中第一个战机
    const defaultPlaneOption = document.querySelector('.plane-option[data-plane="normal"]');
    if (defaultPlaneOption) {
        defaultPlaneOption.classList.add('active');
        selectedPlane = 'normal';
        document.getElementById('selectedPlane').textContent = defaultPlaneOption.querySelector('h3').textContent;
    }
    
    // 默认选中第一关
    const defaultLevelBtn = document.querySelector('.level-btn[data-level="1"]');
    if (defaultLevelBtn) {
        defaultLevelBtn.classList.add('active');
        selectedLevel = 1;
        document.getElementById('selectedLevel').textContent = 1;
    }
    
    // 默认选中普通难度
    const defaultDifficultyBtn = document.querySelector('.difficulty-btn[data-difficulty="normal"]');
    if (defaultDifficultyBtn) {
        defaultDifficultyBtn.classList.add('active');
        difficulty = 'normal';
        document.getElementById('selectedDifficulty').textContent = '普通';
    }
    
    // 炮弹发射方向设置
    const bulletDirectionSelect = document.getElementById('bullet-direction');
    if (bulletDirectionSelect) {
        bulletDirectionSelect.addEventListener('change', (e) => {
            bulletDirectionMode = e.target.value;
        });
        // 初始化设置
        bulletDirectionMode = bulletDirectionSelect.value;
    }
    
    // 游戏模式设置
    const gameModeSelect = document.getElementById('game-mode');
    if (gameModeSelect) {
        gameModeSelect.addEventListener('change', (e) => {
            gameMode = e.target.value;
        });
        // 初始化设置
        gameMode = gameModeSelect.value;
    }
});

// 选关选难度页面事件监听
document.getElementById('levelSelectBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('levelSelectScreen').style.display = 'block';
});

// 战机选择页面 - 显示战机信息
document.querySelectorAll('.plane-option').forEach(option => {
    option.addEventListener('mouseover', () => {
        const planeType = option.dataset.plane;
        const infoElement = document.getElementById('planeInfo');
        if (infoElement) {
            // 根据战机类型显示不同的信息
            let infoHTML = '';
            switch(planeType) {
                case 'normal':
                    infoHTML = `
                        <h3>普通战机</h3>
                        <p>平衡的属性</p>
                        <div class="plane-stats">
                            <div class="stat-item">速度: <span>★★★</span></div>
                            <div class="stat-item">火力: <span>★★★</span></div>
                            <div class="stat-item">生命值: <span>★★★</span></div>
                        </div>
                    `;
                    break;
                case 'speed':
                    infoHTML = `
                        <h3>速度战机</h3>
                        <p>快速移动，灵活作战</p>
                        <div class="plane-stats">
                            <div class="stat-item">速度: <span>★★★★★</span></div>
                            <div class="stat-item">火力: <span>★★★</span></div>
                            <div class="stat-item">生命值: <span>★★</span></div>
                        </div>
                    `;
                    break;
                case 'power':
                    infoHTML = `
                        <h3>火力战机</h3>
                        <p>强大的攻击力</p>
                        <div class="plane-stats">
                            <div class="stat-item">速度: <span>★★</span></div>
                            <div class="stat-item">火力: <span>★★★★★</span></div>
                            <div class="stat-item">生命值: <span>★★★</span></div>
                        </div>
                    `;
                    break;
                case 'tank':
                    infoHTML = `
                        <h3>坦克战机</h3>
                        <p>厚重的装甲</p>
                        <div class="plane-stats">
                            <div class="stat-item">速度: <span>★</span></div>
                            <div class="stat-item">火力: <span>★★</span></div>
                            <div class="stat-item">生命值: <span>★★★★★</span></div>
                        </div>
                    `;
                    break;
            }
            infoElement.innerHTML = infoHTML;
            infoElement.style.display = 'block';
        }
    });
    
    option.addEventListener('mouseout', () => {
        const infoElement = document.getElementById('planeInfo');
        if (infoElement) {
            infoElement.style.display = 'none';
        }
    });
});

document.getElementById('backBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    document.getElementById('levelSelectScreen').style.display = 'none';
    document.getElementById('startScreen').style.display = 'block';
});

// 关卡选择
document.querySelectorAll('.level-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (soundEffects.select) soundEffects.select();
        // 移除其他按钮的活动状态
        document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('active'));
        // 添加当前按钮的活动状态
        btn.classList.add('active');
        // 更新选中的关卡
        selectedLevel = parseInt(btn.dataset.level);
        document.getElementById('selectedLevel').textContent = selectedLevel;
    });
});

// 难度选择
document.querySelectorAll('.difficulty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (soundEffects.select) soundEffects.select();
        // 移除其他按钮的活动状态
        document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
        // 添加当前按钮的活动状态
        btn.classList.add('active');
        // 更新选中的难度
        difficulty = btn.dataset.difficulty;
        // 更新显示
        const difficultyNames = {
            'easy': '简单',
            'normal': '普通',
            'hard': '困难'
        };
        document.getElementById('selectedDifficulty').textContent = difficultyNames[difficulty];
    });
});

// 确认选择
document.getElementById('confirmBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    document.getElementById('levelSelectScreen').style.display = 'none';
    startGameWithSelectedLevel();
});

// 操作说明页面事件监听
document.getElementById('instructionBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('instructionScreen').style.display = 'block';
});

document.getElementById('instructionBackBtn').addEventListener('click', () => {
    if (soundEffects.select) soundEffects.select();
    document.getElementById('instructionScreen').style.display = 'none';
    document.getElementById('startScreen').style.display = 'block';
});

// 游戏设置事件监听
document.getElementById('sound').addEventListener('change', (e) => {
    soundEnabled = e.target.checked;
});

// 初始化游戏
window.addEventListener('load', () => {
    // 显示最高记录
    const highScoreElement = document.getElementById('highScore');
    if (highScoreElement) {
        highScoreElement.textContent = localStorage.getItem('highScore') || 0;
    }
    
    // 默认选中第一关和普通难度
    const level1Btn = document.querySelector('.level-btn[data-level="1"]');
    if (level1Btn) {
        level1Btn.classList.add('active');
    }
    
    const normalDiffBtn = document.querySelector('.difficulty-btn[data-difficulty="normal"]');
    if (normalDiffBtn) {
        normalDiffBtn.classList.add('active');
    }
    
    // 默认选中第一个战机
    const defaultPlaneOption = document.querySelector('.plane-option[data-plane="normal"]');
    if (defaultPlaneOption) {
        defaultPlaneOption.classList.add('active');
        selectedPlane = 0; // 设置为数字索引
        const selectedPlaneElement = document.getElementById('selectedPlane');
        if (selectedPlaneElement) {
            selectedPlaneElement.textContent = defaultPlaneOption.querySelector('h3').textContent;
        }
    }
    
    // 加载战机图片
    loadPlaneImages();
    
    // 初始化音效系统
    initAudio();
});

// 添加用户交互事件以恢复音频上下文（解决自动播放限制和异步响应错误）
document.addEventListener('click', () => {
    if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume();
    }
}, { once: true });

document.addEventListener('keydown', () => {
    if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume();
    }
}, { once: true });

// 暴露全局函数供HTML调用
window.startGame = startGame;
window.restartGame = startGame;
window.returnToMenu = returnToMenu;