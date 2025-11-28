import { Application, Container } from 'pixi.js';
import { Spawner } from './Spawner.js';
import { InputManager } from './InputManager.js';
import { UI } from './UI.js';
import { Effects } from './Effects.js';
import { BUBBLE_TYPES } from './Bubble.js';

const GAME_STATES = {
    START: 'start',
    PLAYING: 'playing',
    GAMEOVER: 'gameover'
};

export class Game {
    constructor() {
        this.app = null;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.state = GAME_STATES.START;
        
        this.score = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.comboDuration = 120;
        
        this.lives = 5;
        this.maxLives = 5;
    }

    async init() {
        this.app = new Application();
        
        await this.app.init({
            width: this.width,
            height: this.height,
            backgroundColor: 0x111111,
            resizeTo: window,
            antialias: true,
            autoDensity: true,
            resolution: window.devicePixelRatio || 1,
        });

        document.getElementById('app').appendChild(this.app.canvas);

        // Layers
        this.gameLayer = new Container();
        this.app.stage.addChild(this.gameLayer);
        
        this.effectsLayer = new Container();
        this.app.stage.addChild(this.effectsLayer);

        this.uiLayer = new Container();
        this.app.stage.addChild(this.uiLayer);

        // Systems
        this.spawner = new Spawner(this.width, this.height, (b) => this.onBubbleEscaped(b));
        this.spawnerContainer = new Container();
        this.gameLayer.addChild(this.spawnerContainer);
        
        // Monkey-patch spawner
        const originalSpawn = this.spawner.spawn.bind(this.spawner);
        this.spawner.spawn = () => {
            const b = originalSpawn();
            this.spawnerContainer.addChild(b);
            return b;
        };

        this.effects = new Effects();
        this.effectsLayer.addChild(this.effects);

        this.ui = new UI(this.width, this.height);
        this.uiLayer.addChild(this.ui);

        this.input = new InputManager(this);

        // Setup resize listener
        window.addEventListener('resize', () => this.onResize());

        // Start Loop
        this.app.ticker.add((ticker) => this.update(ticker));

        // Initial State
        this.setState(GAME_STATES.START);
        
        // Input listeners for UI
        this.ui.startScreen.eventMode = 'static';
        this.ui.startScreen.on('pointerdown', () => this.startGame());
        
        this.ui.gameOverScreen.eventMode = 'static';
        this.ui.gameOverScreen.on('pointerdown', () => this.startGame());
    }

    setState(newState) {
        this.state = newState;
        if (newState === GAME_STATES.START) {
            this.ui.showStart();
            this.clearGame();
        } else if (newState === GAME_STATES.PLAYING) {
            this.ui.showGame();
            this.score = 0;
            this.combo = 0;
            this.lives = 5;
            this.ui.updateScore(0);
            this.ui.updateCombo(0);
            // We might want to update UI to show lives too, but for now score is enough or we can repurpose combo text or add new text.
            // Let's just use the console or implicit "Game Over" for now to keep it simple as per UI class.
        } else if (newState === GAME_STATES.GAMEOVER) {
            this.ui.showGameOver(this.score);
        }
    }

    startGame() {
        if (this.state === GAME_STATES.PLAYING) return;
        this.setState(GAME_STATES.PLAYING);
    }

    clearGame() {
        for (let i = this.spawner.bubbles.length - 1; i >= 0; i--) {
            this.spawner.despawn(this.spawner.bubbles[i], i);
        }
    }

    onResize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.spawner.resize(this.width, this.height);
        this.ui.resize(this.width, this.height);
    }

    update(ticker) {
        const delta = ticker.deltaTime;

        if (this.state === GAME_STATES.PLAYING) {
            this.spawner.update(delta);
            
            // Check for missed bubbles (bubbles that went off screen)
            // Spawner removes them, but doesn't tell us. 
            // We need to check active bubbles position or modify Spawner to notify us.
            // Let's iterate bubbles here to check for misses before Spawner removes them?
            // Or better, modify Spawner to return missed bubbles or trigger a callback.
            // For now, let's just check bounds here since we have access to bubbles.
            
            for (const bubble of this.spawner.bubbles) {
                if (bubble.active && bubble.y < -bubble.radius * 2) {
                    // This bubble is about to be removed by spawner (or already removed if we are late?)
                    // Spawner removes when y < -radius*2.
                    // Let's handle it in Spawner or here.
                    // Actually Spawner.js line 24: if (this.y < -this.radius * 2) this.active = false;
                    // We need to hook into that.
                }
            }
            
            // Combo decay
            if (this.combo > 0) {
                this.comboTimer -= delta;
                if (this.comboTimer <= 0) {
                    this.combo = 0;
                    this.ui.updateCombo(0);
                }
            }
        }

        this.effects.update(delta);
    }

    // We need to modify Spawner to notify us of misses. 
    // Or we can check in update loop.
    // Let's add a method to Game that Spawner calls? 
    // Or just check in Spawner.js and call game.onMiss().
    // Since Spawner doesn't have reference to Game, we can pass a callback or check in Game.update.
    
    // Let's just implement onBubblePop and onMiss properly.
    
    onBubblePop(bubble) {
        if (this.state !== GAME_STATES.PLAYING) return;

        this.effects.createExplosion(bubble.x, bubble.y, bubble.config.color);
        
        if (bubble.type === BUBBLE_TYPES.BOMB) {
            this.lives -= 2;
            this.combo = 0;
            this.ui.updateCombo(0);
            // Flash screen red?
        } else {
            this.combo++;
            this.comboTimer = this.comboDuration;
            
            let points = bubble.config.score;
            if (this.combo > 5) points *= 1.5;
            if (this.combo > 10) points *= 2;
            
            this.score += Math.floor(points);
        }

        if (this.lives <= 0) {
            this.setState(GAME_STATES.GAMEOVER);
        }

        this.ui.updateScore(this.score);
        this.ui.updateCombo(this.combo);

        this.spawner.despawn(bubble);
    }

    onMiss(pos) {
        // This is called when tapping empty space
        if (this.state !== GAME_STATES.PLAYING) return;
        this.combo = 0;
        this.ui.updateCombo(0);
    }
    
    // New method for bubble escaping
    onBubbleEscaped(bubble) {
        if (this.state !== GAME_STATES.PLAYING) return;
        if (bubble.type !== BUBBLE_TYPES.BOMB) {
            this.lives--;
            this.combo = 0;
            this.ui.updateCombo(0);
            if (this.lives <= 0) {
                this.setState(GAME_STATES.GAMEOVER);
            }
        }
    }
}
