// DOM元素
        const starWarsContainer = document.getElementById('starWarsContainer');
        const crawlText = document.getElementById('crawlText');
        const clickContinue = document.getElementById('clickContinue');
        const modalOverlay = document.getElementById('modalOverlay');
        const helpBtn = document.getElementById('helpBtn');
        const helpHimBtn = document.getElementById('helpHimBtn');
        const gameContainer = document.getElementById('gameContainer');
        const gameCanvas = document.getElementById('gameCanvas');
        const controls = document.getElementById('controls');

        // 第4秒显示"点击继续"按钮
        setTimeout(() => {
            clickContinue.classList.add('show');
        }, 4000);

        // 监听动画结束事件
        crawlText.addEventListener('animationend', function() {
            clickContinue.classList.add('show');
        });

        // 点击继续显示模态框
        clickContinue.addEventListener('click', showModal);

        // 点击星球大战容器也可以继续
        starWarsContainer.addEventListener('click', function(e) {
            if (e.target === starWarsContainer) {
                showModal();
            }
        });

        // 显示模态框函数
        function showModal() {
            starWarsContainer.style.display = 'none';
            modalOverlay.style.display = 'flex';
        }

        // 按钮点击事件
        helpBtn.addEventListener('click', startGame);
        helpHimBtn.addEventListener('click', startGame);

        // 开始游戏
        function startGame() {
            modalOverlay.style.display = 'none';
            gameContainer.style.display = 'flex';
            initGame();
        }

        // 初始化游戏
        function initGame() {
            const ctx = gameCanvas.getContext('2d');
            
            // 游戏状态变量
            let gameOver = false;
            let gameWon = false;
            let gameLoopId = null; // 用于存储游戏循环ID
            
            // 游戏世界尺寸
            const world = {
                width: 3600,
                height: gameCanvas.height
            };
            
            // 玩家角色
            const player = {
                x: 100,
                y: 300,
                width: 24,
                height: 48,
                speed: 3,
                velX: 0,
                velY: 0,
                jumpStrength: -8,
                gravity: 0.15,
                isJumping: false,
                canDoubleJump: false,
                facingRight: true,
                health: 100,
                maxHealth: 100,
                lastHitTime: 0,
                invincibleTime: 1000
            };
            
            // 篮球武器系统
            const basketballs = [];
            const basketball = {
                radius: 15,
                speed: 5,
                color: '#FF8C00',
                damage: 30,
                cooldown: 400,
                lastShotTime: 0
            };
            
            // 连续的地面
            const ground = {
                y: gameCanvas.height - 40,
                height: 40,
                color: '#8B4513'
            };
            
            // 平台数组
            const platforms = [
                { x: 200,  y: 300, width: 300, height: 15, color: '#E67E22', canPass: true },
                { x: 450,  y: 390, width: 400, height: 15, color: '#E67E22', canPass: true },
                { x: 700,  y: 300, width: 420, height: 15, color: '#E67E22', canPass: true },
                { x: 1000, y: 390, width: 450, height: 15, color: '#E67E22', canPass: true },
                { x: 1400, y: 320, width: 200, height: 15, color: '#E67E22', canPass: true },
                { x: 1600, y: 320, width: 380, height: 15, color: '#E67E22', canPass: true },
                { x: 1900, y: 380, width: 330, height: 15, color: '#E67E22', canPass: true },
                { x: 2200, y: 265, width: 600, height: 15, color: '#E67E22', canPass: true },
                { x: 2400, y: 360, width: 690, height: 15, color: '#E67E22', canPass: true },
                { x: 3000, y: 240, width: 550, height: 15, color: '#E67E22', canPass: true },
                { x: 3400, y: 350, width: 300, height: 15, color: '#E67E22', canPass: true }
            ];
            
            // Boss直升机
            const boss = {
                x: 500,
                y: 100,
                width: 120,
                height: 40,
                health: 2200,
                maxHealth: 2200,
                phase: 1,
                color: '#666',
                targetX: 500,
                targetY: 100,
                speed: 1,
                attackCooldown: 0,
                attackInterval: 2000,
                meleeDamage: 20,
                meleeRange: 50,
                bullets: [],
                chargeSpeed: 5,
                isCharging: false,
                chargeCooldown: 0,
                chargeInterval: 3000,
                lastBulletTime: 0,
                bulletCooldown: 1000,
                alive: true
            };
            
            // 红药丸数组
            const pills = [];

            // 音效系统
            const audioSystem = {
                criticalSound: new Audio('mam.MP3'), // 暴击音效
                victorySound: new Audio('victory.MP3'), // 胜利音效
                defeatSound: new Audio('defeat.MP3'), // 失败音效
                bgmSound: new Audio('bgm.MP3'), // 战斗BGM
                activeSounds: [],

                init: function() {
                    // 预加载音效
                    this.criticalSound.volume = 1;
                    this.victorySound.volume = 1;
                    this.defeatSound.volume = 1;
                    this.bgmSound.volume = 0.5;
                    this.bgmSound.loop = true;
                    
                    // 预加载音频
                    this.criticalSound.load();
                    this.victorySound.load();
                    this.defeatSound.load();
                    this.bgmSound.load();
                },

                playCritical: function() {
        // 创建新的Audio对象，避免重复使用同一个对象
        const sound = new Audio('mam.MP3');
        sound.volume = 1;
        sound.play().catch(e => console.log('暴击音效播放失败:', e));
        // 将音效添加到活动音效列表
        this.activeSounds.push(sound);
        // 音效播放结束后从活动列表中移除
        sound.onended = () => {
            const index = this.activeSounds.indexOf(sound);
            if (index > -1) {
                this.activeSounds.splice(index, 1);
            }
        };
    },
    
    playVictory: function() {
        this.victorySound.currentTime = 0;
        this.victorySound.play().catch(e => console.log('胜利音效播放失败:', e));
        // 将胜利音效添加到活动音效列表
        this.activeSounds.push(this.victorySound);
        this.victorySound.onended = () => {
            const index = this.activeSounds.indexOf(this.victorySound);
            if (index > -1) {
                this.activeSounds.splice(index, 1);
            }
        };
    },
    
    playDefeat: function() {
        this.defeatSound.currentTime = 0;
        this.defeatSound.play().catch(e => console.log('失败音效播放失败:', e));
        // 将失败音效添加到活动音效列表
        this.activeSounds.push(this.defeatSound);
        this.defeatSound.onended = () => {
            const index = this.activeSounds.indexOf(this.defeatSound);
            if (index > -1) {
                this.activeSounds.splice(index, 1);
            }
        };
    },
    
    playBGM: function() {
        this.bgmSound.currentTime = 0;
        this.bgmSound.play().catch(e => console.log('BGM播放失败:', e));
    },
    
    stopBGM: function() {
        this.bgmSound.pause();
        this.bgmSound.currentTime = 0;
    },
    
    // 新增: 停止所有音效
    stopAllSounds: function() {
        // 停止BGM
        this.stopBGM();
        
        // 停止所有活动音效
        this.activeSounds.forEach(sound => {
            sound.pause();
            sound.currentTime = 0;
        });
        
        // 清空活动音效列表
        this.activeSounds = [];
    }
}
            
            // 初始化音效系统
            audioSystem.init();
            
            // Boss子弹
            class BossBullet {
                constructor(x, y, velX, velY, isMiddle = false) {
                    this.x = x;
                    this.y = y;
                    this.velX = velX;
                    this.velY = velY;
                    this.width = 30;
                    this.height = 15;
                    this.damage = isMiddle ? 16 : 4; // 中间子弹伤害高
                    this.speed = 2;
                    this.isMiddle = isMiddle; // 标记是否为中间子弹
                }
                
                update() {
                    this.x += this.velX * this.speed;
                    this.y += this.velY * this.speed;
                }
                
                draw(ctx, cameraOffsetX) {
                    // 中间子弹为红色，其他为黄色
                    ctx.fillStyle = this.isMiddle ? '#FF0000' : '#FFFF00';
                    ctx.beginPath();
                    ctx.ellipse(
                        this.x - cameraOffsetX, 
                        this.y, 
                        this.width/2, 
                        this.height/2, 
                        0, 0, Math.PI * 2
                    );
                    ctx.fill();
                    
                    // 为红色子弹添加发光效果
                    if (this.isMiddle) {
                        ctx.shadowColor = '#FF0000';
                        ctx.shadowBlur = 10;
                        ctx.fill();
                        ctx.shadowBlur = 0;
                    }
                }
            }
            
            // 红药丸类
            class HealthPill {
                constructor(x, y) {
                    this.x = x;
                    this.y = y;
                    this.width = 12;
                    this.height = 12;
                    this.fallSpeed = 1.5;

                     // 创建Image对象并加载BHC.jpg
        this.image = new Image();
        this.image.src = 'BHC.png'; // 确保图片路径正确
        this.imageLoaded = false;
        
        // 图片加载成功后的回调
        this.image.onload = () => {
            this.imageLoaded = true;
            // 可以设置根据图片实际尺寸调整width和height
            this.width = this.image.width*0.1;
            this.height = this.image.height*0.1;
        };
        
        this.image.onerror = () => {
            console.error('BHC.png加载失败');
            this.imageLoaded = false;
        };
    }
                
                
                update() {
                    this.y += this.fallSpeed;
                    
                    if (this.y + this.height > ground.y) {
                        this.y = ground.y - this.height;
                    }
                    
                    for (const platform of platforms) {
                        if (this.x < platform.x + platform.width &&
                            this.x + this.width > platform.x &&
                            this.y < platform.y + platform.height &&
                            this.y + this.height > platform.y) {
                            
                            this.y = platform.y - this.height;
                        }
                    }
                }
                
                //渲染红药丸
                draw(ctx, cameraOffsetX) {
        const drawX = this.x - cameraOffsetX;
        const drawY = this.y;
        
        if (this.imageLoaded) {
            // 使用drawImage绘制图片
            ctx.drawImage(this.image, drawX, drawY, this.width, this.height);
        } else {
            // 图片加载失败时的备用绘制方案（红色圆形）
            ctx.fillStyle = '#FF0000';
            ctx.beginPath();
            ctx.arc(drawX + this.width/2, drawY + this.height/2, this.width/2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(drawX, drawY + this.height/2);
            ctx.lineTo(drawX + this.width, drawY + this.height/2);
            ctx.stroke();
        }
    }
}  
            // 穿透平台机制
            let isPassingThrough = false;
            let passThroughTimer = 0;
            const PASS_THROUGH_DURATION = 150;
            
            // 键盘输入处理
            const keys = {
                left: false,
                right: false,
                up: false,
                down: false
            };
            
            // 键盘事件监听函数
            function handleKeydown(e) {
                if (gameOver) return;
                
                switch(e.key) {
                    case 'ArrowLeft':
                    case 'a':
                        keys.left = true;
                        player.facingRight = false;
                        break;
                    case 'ArrowRight':
                    case 'd':
                        keys.right = true;
                        player.facingRight = true;
                        break;
                    case 'ArrowUp':
                    case ' ':
                    case 'w':
                        keys.up = true;
                        break;
                    case 'ArrowDown':
                    case 's':
                        keys.down = true;
                        if (!isPassingThrough) {
                            isPassingThrough = true;
                            passThroughTimer = PASS_THROUGH_DURATION;
                        }
                        break;
                }
            }
            
            function handleKeyup(e) {
                if (gameOver) return;
                
                switch(e.key) {
                    case 'ArrowLeft':
                    case 'a':
                        keys.left = false;
                        break;
                    case 'ArrowRight':
                    case 'd':
                        keys.right = false;
                        break;
                    case 'ArrowUp':
                    case ' ':
                    case 'w':
                        keys.up = false;
                        break;
                    case 'ArrowDown':
                    case 's':
                        keys.down = false;
                        break;
                }
            }
            
            // 鼠标点击投掷篮球函数
            function handleCanvasClick(e) {
                if (gameOver) return;
                
                const currentTime = Date.now();
                if (currentTime - basketball.lastShotTime < basketball.cooldown) {
                    return;
                }
                
                basketball.lastShotTime = currentTime;
                
                const rect = gameCanvas.getBoundingClientRect();
                const cameraOffsetX = calculateCameraOffset();
                
                const mouseX = e.clientX - rect.left + cameraOffsetX;
                const mouseY = e.clientY - rect.top;
                
                const ballX = player.x + player.width / 2;
                const ballY = player.y + player.height / 2;
                
                const dx = mouseX - ballX;
                const dy = mouseY - ballY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                const dirX = distance > 0 ? dx / distance : 0;
                const dirY = distance > 0 ? dy / distance : 0;
                
                const isCritical = Math.random() < 0.1;
                const damage = isCritical ? basketball.damage * 2 : basketball.damage;
                
                 // 如果是暴击，播放音效
                if (isCritical) {
                    audioSystem.playCritical();
                }

                basketballs.push({
                    x: ballX,
                    y: ballY,
                    velX: dirX * basketball.speed,
                    velY: dirY * basketball.speed,
                    radius: basketball.radius,
                    damage: damage,
                    isCritical: isCritical
                });
            }
            
            // 绑定事件监听器
            window.addEventListener('keydown', handleKeydown);
            window.addEventListener('keyup', handleKeyup);
            gameCanvas.addEventListener('click', handleCanvasClick);
            
            // 更新红药丸
            function updatePills() {
                for (let i = pills.length - 1; i >= 0; i--) {
                    const pill = pills[i];
                    pill.update();
                    
                    if (player.x < pill.x + pill.width &&
                        player.x + player.width > pill.x &&
                        player.y < pill.y + pill.height &&
                        player.y + player.height > pill.y) {
                        
                        player.health = Math.min(player.health + 10, player.maxHealth);
                        pills.splice(i, 1);
                        continue;
                    }
                    
                    if (pill.y > gameCanvas.height + 50) {
                        pills.splice(i, 1);
                    }
                }
            }
            
            // Boss AI
            function updateBoss(deltaTime) {
                if (!boss.alive || gameOver) {
                    return;
                }
                
                if (boss.health <= 1200 && boss.phase === 1) {
                    boss.phase = 2;
                    boss.color = '#FF0000';
                    boss.speed = 2.5;
                }
                
                if (boss.attackCooldown > 0) {
                    boss.attackCooldown -= deltaTime;
                }
                
                if (boss.chargeCooldown > 0) {
                    boss.chargeCooldown -= deltaTime;
                }
                
                if (boss.lastBulletTime > 0) {
                    boss.lastBulletTime -= deltaTime;
                }
                
                if (boss.phase === 1) {
                    if (Math.abs(boss.x - boss.targetX) < 10 && Math.abs(boss.y - boss.targetY) < 10) {
                        boss.targetX = 200 + Math.random() * (world.width - 400);
                        boss.targetY = 50 + Math.random() * 200;
                    }
                    
                    const dx = boss.targetX - boss.x;
                    const dy = boss.targetY - boss.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance > 0) {
                        boss.x += (dx / distance) * boss.speed;
                        boss.y += (dy / distance) * boss.speed;
                    }
                    
                    // 第一阶段发射3颗方向不同的子弹
                    if (boss.lastBulletTime <= 0) {
                        boss.lastBulletTime = boss.bulletCooldown;
                        
                        const toPlayerX = player.x - boss.x;
                        const toPlayerY = player.y - boss.y;
                        const toPlayerDist = Math.sqrt(toPlayerX * toPlayerX + toPlayerY * toPlayerY);
                        
                        if (toPlayerDist > 0) {
                            const angle = Math.atan2(toPlayerY, toPlayerX);
                            
                             // 第一颗子弹 - 直接瞄准玩家（红色子弹，伤害翻倍）
                            const bullet1 = new BossBullet(
                                boss.x + boss.width / 2,
                                boss.y + boss.height / 2,
                                Math.cos(angle),
                                Math.sin(angle),
                                true // 中间子弹标记
                            );
                            boss.bullets.push(bullet1);
                            
                            // 第二颗子弹 - 向左偏移0.35弧度
                            const bullet2 = new BossBullet(
                                boss.x + boss.width / 2,
                                boss.y + boss.height / 2,
                                Math.cos(angle - 0.35),
                                Math.sin(angle - 0.35)
                            );
                            boss.bullets.push(bullet2);
                            
                            // 第三颗子弹 - 向右偏移0.35弧度
                            const bullet3 = new BossBullet(
                                boss.x + boss.width / 2,
                                boss.y + boss.height / 2,
                                Math.cos(angle + 0.35),
                                Math.sin(angle + 0.35)
                            );
                            boss.bullets.push(bullet3);
                        }
                    }
                    
                    if (boss.attackCooldown <= 0) {
                        const distanceToPlayer = Math.sqrt(
                            Math.pow(player.x - boss.x, 2) + Math.pow(player.y - boss.y, 2)
                        );
                        
                        if (distanceToPlayer < boss.meleeRange) {
                            const currentTime = Date.now();
                            if (currentTime - player.lastHitTime > player.invincibleTime) {
                                player.health -= boss.meleeDamage;
                                player.lastHitTime = currentTime;
                                if (player.health < 0) player.health = 0;
                                
                                if (player.health <= 0) {
                                    gameOver = true;
                                     // 播放失败音效
                                    audioSystem.playDefeat();
                                    // 停止BGM
                                    audioSystem.stopBGM();
                                }
                            }
                            boss.attackCooldown = boss.attackInterval;
                        }
                    }
                }
                else if (boss.phase === 2) {
                    if (boss.lastBulletTime <= 0) {
                        boss.lastBulletTime = boss.bulletCooldown;
                        
                        const toPlayerX = player.x - boss.x;
                        const toPlayerY = player.y - boss.y;
                        const toPlayerDist = Math.sqrt(toPlayerX * toPlayerX + toPlayerY * toPlayerY);
                        
                        if (toPlayerDist > 0) {
                            const angle = Math.atan2(toPlayerY, toPlayerX);
                            
                            // 第二阶段也发射3颗子弹
                            const bullet1 = new BossBullet(
                                boss.x + boss.width / 2,
                                boss.y + boss.height / 2,
                                Math.cos(angle),
                                Math.sin(angle)
                            );
                            boss.bullets.push(bullet1);
                            
                            const bullet2 = new BossBullet(
                                boss.x + boss.width / 2,
                                boss.y + boss.height / 2,
                                Math.cos(angle - 0.3),
                                Math.sin(angle - 0.3)
                            );
                            boss.bullets.push(bullet2);
                            
                            const bullet3 = new BossBullet(
                                boss.x + boss.width / 2,
                                boss.y + boss.height / 2,
                                Math.cos(angle + 0.3),
                                Math.sin(angle + 0.3)
                            );
                            boss.bullets.push(bullet3);
                        }
                    }
                    
                    if (!boss.isCharging && boss.chargeCooldown <= 0) {
                        boss.isCharging = true;
                        boss.chargeCooldown = boss.chargeInterval;
                        
                        boss.targetX = player.x;
                        boss.targetY = player.y;
                    }
                    
                    if (boss.isCharging) {
                        const dx = boss.targetX - boss.x;
                        const dy = boss.targetY - boss.y;
                        const distance = Math.sqrt(dx * dx + dy * dy);
                        
                        if (distance > 10) {
                            boss.x += (dx / distance) * boss.chargeSpeed;
                            boss.y += (dy / distance) * boss.chargeSpeed;
                        } else {
                            boss.isCharging = false;
                        }
                        
                        const playerRect = {
                            x: player.x,
                            y: player.y,
                            width: player.width,
                            height: player.height
                        };
                        
                        const bossRect = {
                            x: boss.x,
                            y: boss.y,
                            width: boss.width,
                            height: boss.height
                        };
                        
                        if (checkRectCollision(playerRect, bossRect)) {
                            const currentTime = Date.now();
                            if (currentTime - player.lastHitTime > player.invincibleTime) {
                                player.health -= 20;
                                player.lastHitTime = currentTime;
                                if (player.health < 0) player.health = 0;
                                
                                if (player.health <= 0) {
                                    gameOver = true;
                                     // 播放失败音效
                                    audioSystem.playDefeat();
                                    // 停止BGM
                                    audioSystem.stopBGM();
                                }
                            }
                            boss.isCharging = false;
                        }
                    } else {
                        if (Math.abs(boss.x - boss.targetX) < 10 && Math.abs(boss.y - boss.targetY) < 10) {
                            boss.targetX = 200 + Math.random() * (world.width - 400);
                            boss.targetY = 50 + Math.random() * 200;
                        }
                        
                        const dx = boss.targetX - boss.x;
                        const dy = boss.targetY - boss.y;
                        const distance = Math.sqrt(dx * dx + dy * dy);
                        
                        if (distance > 0) {
                            boss.x += (dx / distance) * boss.speed;
                            boss.y += (dy / distance) * boss.speed;
                        }
                    }
                }
                
                for (let i = boss.bullets.length - 1; i >= 0; i--) {
                    const bullet = boss.bullets[i];
                    bullet.update();
                    
                    const dx = bullet.x - (player.x + player.width / 2);
                    const dy = bullet.y - (player.y + player.height / 2);
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < bullet.width/2 + Math.max(player.width, player.height) / 2) {
                        const currentTime = Date.now();
                        if (currentTime - player.lastHitTime > player.invincibleTime) {
                            player.health -= bullet.damage;
                            player.lastHitTime = currentTime;
                            if (player.health < 0) player.health = 0;
                            
                            if (player.health <= 0) {
                                gameOver = true;
                                 // 播放失败音效
                                audioSystem.playDefeat();
                                // 停止BGM
                                audioSystem.stopBGM();
                            }
                        }
                        boss.bullets.splice(i, 1);
                        continue;
                    }
                    
                    if (bullet.x < -100 || bullet.x > world.width + 100 ||
                        bullet.y < -100 || bullet.y > gameCanvas.height + 100) {
                        boss.bullets.splice(i, 1);
                    }
                }
            }
            
            // 矩形碰撞检测
            function checkRectCollision(rect1, rect2) {
                return rect1.x < rect2.x + rect2.width &&
                       rect1.x + rect1.width > rect2.x &&
                       rect1.y < rect2.y + rect2.height &&
                       rect1.y + rect1.height > rect2.y;
            }
            
            // 穿透平台计时器更新
            function updatePassThrough(deltaTime) {
                if (isPassingThrough) {
                    passThroughTimer -= deltaTime;
                    if (passThroughTimer <= 0) {
                        isPassingThrough = false;
                    }
                }
            }
            
            // 玩家输入处理
            function handleInput() {
                if (gameOver) return;
                
                player.velX = 0;
                
                if (keys.left) {
                    player.velX = -player.speed;
                }
                if (keys.right) {
                    player.velX = player.speed;
                }
                
                if (keys.up && !player.isJumping) {
                    player.velY = player.jumpStrength;
                    player.isJumping = true;
                    player.canDoubleJump = true;
                } else if (keys.up && player.canDoubleJump) {
                    player.velY = player.jumpStrength * 0.8;
                    player.canDoubleJump = false;
                }
            }
            
            // 更新篮球位置
            function updateBasketballs() {
                for (let i = basketballs.length - 1; i >= 0; i--) {
                    const ball = basketballs[i];
                    ball.x += ball.velX;
                    ball.y += ball.velY;
                    
                    const dx = ball.x - (boss.x + boss.width / 2);
                    const dy = ball.y - (boss.y + boss.height / 2);
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < ball.radius + Math.max(boss.width, boss.height) / 2) {
                        const oldHealth = boss.health;
                        boss.health -= ball.damage;
                        
                        if (boss.health <= 0) {
                            boss.health = 0;
                            boss.alive = false;
                            gameWon = true;
                            gameOver = true;
                            boss.bullets = [];
                            pills.length = 0;
                            // 播放胜利音效
                            audioSystem.playVictory();
                            // 停止BGM
                            audioSystem.stopBGM();
                        } else if (boss.health < oldHealth && Math.random() < 0.14) {
                            pills.push(new HealthPill(boss.x + boss.width/2, boss.y + boss.height));
                        }
                        
                        basketballs.splice(i, 1);
                        continue;
                    }
                    
                    if (ball.x < -ball.radius || ball.x > world.width + ball.radius ||
                        ball.y < -ball.radius || ball.y > gameCanvas.height + ball.radius) {
                        basketballs.splice(i, 1);
                    }
                }
            }
            
            // 碰撞检测
            function checkCollisions() {
                if (gameOver) return;
                
                let onGround = false;
                
                if (player.y + player.height > ground.y) {
                    player.y = ground.y - player.height;
                    player.velY = 0;
                    player.isJumping = false;
                    player.canDoubleJump = false;
                    onGround = true;
                }
                
                platforms.forEach(platform => {
                    if (isPassingThrough) {
                        return;
                    }
                    
                    if (player.x < platform.x + platform.width &&
                        player.x + player.width > platform.x &&
                        player.y < platform.y + platform.height &&
                        player.y + player.height > platform.y) {
                        
                        if (player.velY > 0 && player.y + player.height < platform.y + platform.height / 2) {
                            player.y = platform.y - player.height;
                            player.velY = 0;
                            player.isJumping = false;
                            player.canDoubleJump = false;
                            onGround = true;
                        }
                    }
                });
                
                if (player.x < 0) {
                    player.x = 0;
                    player.velX = 0;
                }
                if (player.x + player.width > world.width) {
                    player.x = world.width - player.width;
                    player.velX = 0;
                }
                
                player.isJumping = !onGround;
            }
            
            // 计算相机偏移
            function calculateCameraOffset() {
                let targetOffsetX = player.x - gameCanvas.width / 2 + player.width / 2;
                targetOffsetX = Math.max(0, Math.min(targetOffsetX, world.width - gameCanvas.width));
                return targetOffsetX;
            }
            
            // 绘制血条
            function drawHealthBar(x, y, width, height, currentHealth, maxHealth, isBoss = false) {
                const barWidth = width;
                const barHeight = 8;
                const healthPercent = currentHealth / maxHealth;
                
                ctx.fillStyle = '#333';
                ctx.fillRect(x - barWidth / 2, y - height / 2 - 20, barWidth, barHeight);
                
                if (healthPercent > 0.6) {
                    ctx.fillStyle = '#00FF00';
                } else if (healthPercent > 0.3) {
                    ctx.fillStyle = '#FFFF00';
                } else {
                    ctx.fillStyle = '#FF0000';
                }
                
                ctx.fillRect(x - barWidth / 2, y - height / 2 - 20, barWidth * healthPercent, barHeight);
                
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 1;
                ctx.strokeRect(x - barWidth / 2, y - height / 2 - 20, barWidth, barHeight);
                
                ctx.fillStyle = '#FFF';
                ctx.font = '12px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(
                    `${Math.ceil(currentHealth)}/${maxHealth}`,
                    x,
                    y - height / 2 - 22
                );
            }
            
            // 绘制直升机Boss
            function drawBoss(cameraOffsetX) {
                if (!boss.alive || gameOver) {
                    return;
                }
                
                const x = boss.x - cameraOffsetX;
                const y = boss.y;
                
                ctx.fillStyle = boss.color;
                ctx.fillRect(x, y, boss.width, boss.height);
                
                ctx.fillStyle = '#999';
                ctx.fillRect(x + boss.width / 2 - 30, y - 10, 60, 5);
                
                ctx.fillStyle = '#777';
                ctx.fillRect(x + boss.width - 10, y + boss.height / 2 - 5, 20, 10);
                
                ctx.fillStyle = '#1E90FF';
                ctx.fillRect(x + boss.width * 0.7, y + 5, 20, 15);
                
                if (boss.phase === 2) {
                    ctx.fillStyle = '#FF4500';
                    ctx.font = 'bold 16px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText('II', x + boss.width / 2, y - 25);
                }
                
                drawHealthBar(
                    x + boss.width / 2,
                    y,
                    boss.width + 40,
                    boss.height,
                    boss.health,
                    boss.maxHealth,
                    true
                );
            }
            
            // 绘制非洲风格像素人
            function drawPlayer(cameraOffsetX) {
                if (gameOver) return;
                
                const x = player.x - cameraOffsetX;
                const y = player.y;
                
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(x, y, player.width, player.height * 0.3);
                
                ctx.fillStyle = '#FFFF00';
                ctx.fillRect(x, y + player.height * 0.3, player.width, player.height * 0.4);
                
                ctx.fillStyle = '#800080';
                ctx.font = 'bold 14px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('24', x + player.width / 2, y + player.height * 0.5);
                
                ctx.fillStyle = '#FFFF00';
                ctx.fillRect(x, y + player.height * 0.7, player.width, player.height * 0.1);
                
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(x + player.width * 0.2, y + player.height * 0.7, 
                            player.width * 0.3, player.height * 0.3);
                ctx.fillRect(x + player.width * 0.5, y + player.height * 0.7, 
                            player.width * 0.3, player.height * 0.3);
                
                ctx.fillStyle = '#000';
                if (player.facingRight) {
                    ctx.fillRect(x + player.width * 0.7, y + player.height * 0.1, 4, 4);
                    ctx.fillRect(x + player.width * 0.6, y + player.height * 0.2, 8, 2);
                } else {
                    ctx.fillRect(x + player.width * 0.3, y + player.height * 0.1, 4, 4);
                    ctx.fillRect(x + player.width * 0.3, y + player.height * 0.2, 8, 2);
                }
                
                drawHealthBar(
                    x + player.width / 2,
                    y,
                    player.width + 20,
                    player.height,
                    player.health,
                    player.maxHealth,
                    false
                );
                
                const currentTime = Date.now();
                if (currentTime - player.lastHitTime < player.invincibleTime) {
                    const timeSinceHit = currentTime - player.lastHitTime;
                    if (Math.floor(timeSinceHit / 100) % 2 === 0) {
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                        ctx.fillRect(x, y, player.width, player.height);
                    }
                }
            }
            
            // 绘制篮球
            function drawBasketballs(cameraOffsetX) {
                basketballs.forEach(ball => {
                    if (ball.isCritical) {
                        ctx.fillStyle = '#FF0000';
                    } else {
                        ctx.fillStyle = basketball.color;
                    }
                    
                    ctx.beginPath();
                    ctx.arc(ball.x - cameraOffsetX, ball.y, ball.radius, 0, Math.PI * 2);
                    ctx.fill();
                    
                    ctx.strokeStyle = '#000';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(ball.x - cameraOffsetX, ball.y, ball.radius, 0, Math.PI * 2);
                    ctx.stroke();
                    
                    ctx.beginPath();
                    ctx.moveTo(ball.x - cameraOffsetX - ball.radius, ball.y);
                    ctx.lineTo(ball.x - cameraOffsetX + ball.radius, ball.y);
                    ctx.stroke();
                    
                    ctx.beginPath();
                    ctx.moveTo(ball.x - cameraOffsetX, ball.y - ball.radius);
                    ctx.lineTo(ball.x - cameraOffsetX, ball.y + ball.radius);
                    ctx.stroke();
                    
                    if (ball.isCritical) {
                        ctx.fillStyle = '#FFD700';
                        ctx.font = 'bold 12px Arial';
                        ctx.textAlign = 'center';
                        ctx.fillText('CRIT!', ball.x - cameraOffsetX, ball.y - ball.radius - 5);
                    }
                });
            }
            
            // 绘制Boss子弹
            function drawBossBullets(cameraOffsetX) {
                if (!boss.alive || gameOver) {
                    return;
                }
                
                boss.bullets.forEach(bullet => {
                    bullet.draw(ctx, cameraOffsetX);
                });
            }
            
            // 绘制红药丸
            function drawPills(cameraOffsetX) {
                pills.forEach(pill => {
                    pill.draw(ctx, cameraOffsetX);
                });
            }
            
            // 绘制"再来一次"按钮
            function drawRestartButton() {
                const buttonX = gameCanvas.width / 2;
                const buttonY = gameCanvas.height / 2 + 100;
                const buttonWidth = 200;
                const buttonHeight = 50;
                
                // 绘制按钮背景
                ctx.fillStyle = '#222';
                ctx.fillRect(buttonX - buttonWidth/2, buttonY - buttonHeight/2, buttonWidth, buttonHeight);
                
                // 绘制按钮边框
                ctx.strokeStyle = '#FFE81F';
                ctx.lineWidth = 3;
                ctx.strokeRect(buttonX - buttonWidth/2, buttonY - buttonHeight/2, buttonWidth, buttonHeight);
                
                // 绘制按钮文字
                ctx.fillStyle = '#FFE81F';
                ctx.font = 'bold 24px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('再来一次', buttonX, buttonY);
                
                return {
                    x: buttonX - buttonWidth/2,
                    y: buttonY - buttonHeight/2,
                    width: buttonWidth,
                    height: buttonHeight
                };
            }
            
            // 检查是否点击了"再来一次"按钮
            function checkRestartButtonClick(mouseX, mouseY, buttonRect) {
                return mouseX >= buttonRect.x && 
                       mouseX <= buttonRect.x + buttonRect.width &&
                       mouseY >= buttonRect.y && 
                       mouseY <= buttonRect.y + buttonRect.height;
            }
            
            // 重新开始游戏
            function restartGame() {
                // 停止所有音效
                audioSystem.stopAllSounds();
                // 移除事件监听器
                window.removeEventListener('keydown', handleKeydown);
                window.removeEventListener('keyup', handleKeyup);
                gameCanvas.removeEventListener('click', handleCanvasClick);
                
                // 停止游戏循环
                if (gameLoopId) {
                    cancelAnimationFrame(gameLoopId);
                }
                
                // 重新开始游戏
                startGame();
            }
            
            // 渲染游戏画面
            function draw() {
                const cameraOffsetX = calculateCameraOffset();
                
                ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
                
                ctx.fillStyle = '#87CEEB';
                ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
                
                ctx.fillStyle = ground.color;
                ctx.fillRect(-cameraOffsetX, ground.y, world.width, ground.height);
                
                platforms.forEach(platform => {
                    ctx.fillStyle = platform.color;
                    ctx.fillRect(platform.x - cameraOffsetX, platform.y, platform.width, platform.height);
                    
                    ctx.strokeStyle = '#34495E';
                    ctx.setLineDash([5, 3]);
                    ctx.strokeRect(platform.x - cameraOffsetX, platform.y, platform.width, platform.height);
                    ctx.setLineDash([]);
                });
                
                drawPills(cameraOffsetX);
                drawBossBullets(cameraOffsetX);
                drawBasketballs(cameraOffsetX);
                drawBoss(cameraOffsetX);
                drawPlayer(cameraOffsetX);
                
                if (isPassingThrough) {
                    ctx.fillStyle = 'rgba(52, 152, 219, 0.3)';
                    ctx.fillRect(player.x - cameraOffsetX, player.y, player.width, player.height);
                }
                
                ctx.fillStyle = '#000';
                ctx.font = '16px Arial';
                ctx.textAlign = 'left';
                if (boss.alive) {
                    ctx.fillText(`Boss血量: ${Math.ceil(boss.health)}/${boss.maxHealth}`, 10, 30);
                } else {
                    ctx.fillText(`Boss已被击败!`, 10, 30);
                }
                ctx.fillText(`玩家血量: ${Math.ceil(player.health)}/${player.maxHealth}`, 10, 50);
                if (boss.alive) {
                    ctx.fillText(`阶段: ${boss.phase}`, 10, 70);
                }
                
                // 游戏结束画面
                if (gameOver) {
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                    ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
                    
                    if (gameWon) {
                        ctx.fillStyle = '#00FF00';
                        ctx.font = 'bold 48px Arial';
                        ctx.textAlign = 'center';
                        ctx.fillText('小朋友，谢谢你救了牢大', gameCanvas.width / 2, gameCanvas.height / 2 - 50);
                    } else {
                        ctx.fillStyle = '#FF0000';
                        ctx.font = 'bold 48px Arial';
                        ctx.textAlign = 'center';
                        ctx.fillText('牢大又一次坠机了', gameCanvas.width / 2, gameCanvas.height / 2 - 50);
                    }
                    
                    // 绘制"再来一次"按钮
                    const restartButton = drawRestartButton();
                    
                    // 返回按钮信息用于点击检测
                    return restartButton;
                }
                
                return null;
            }
            
            // 处理游戏结束后的点击事件
            function handleGameOverClick(e) {
                if (!gameOver) return;
                
                const rect = gameCanvas.getBoundingClientRect();
                const mouseX = e.clientX - rect.left;
                const mouseY = e.clientY - rect.top;
                
                // 重新绘制以获取按钮位置
                ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
                const restartButton = draw();
                
                if (restartButton && checkRestartButtonClick(mouseX, mouseY, restartButton)) {
                    restartGame();
                }
            }
            
            // 添加游戏结束后的点击事件监听
            gameCanvas.addEventListener('click', handleGameOverClick);
            
            // 游戏主循环
            function gameLoop(timestamp) {
                const deltaTime = timestamp - lastTime || 0;
                lastTime = timestamp;
                
                if (!gameOver) {
                    updatePassThrough(deltaTime);
                    handleInput();
                    updateBoss(deltaTime);
                    updatePills();
                    
                    player.velY += player.gravity;
                    player.x += player.velX;
                    player.y += player.velY;
                    
                    updateBasketballs();
                    checkCollisions();
                }
                
                draw();
                
                gameLoopId = requestAnimationFrame(gameLoop);
            }
            
            // 启动游戏循环
            let lastTime = 0;

             // 播放战斗BGM
            audioSystem.playBGM();

            gameLoop(0);
        }
