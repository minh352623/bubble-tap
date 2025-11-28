import { Bubble, BUBBLE_TYPES } from './Bubble.js';

export class Spawner {
    constructor(gameWidth, gameHeight, onEscape) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.onEscape = onEscape;
        this.bubbles = [];
        this.pool = [];
        this.spawnTimer = 0;
        this.spawnInterval = 20; // Frames between spawns (approx 0.3 sec at 60fps)
        this.difficultyMultiplier = 1;
    }

    update(delta) {
        this.spawnTimer -= delta;
        if (this.spawnTimer <= 0) {
            this.spawn();
            this.spawnTimer = this.spawnInterval / this.difficultyMultiplier;
        }

        // Update all active bubbles
        for (let i = this.bubbles.length - 1; i >= 0; i--) {
            const bubble = this.bubbles[i];
            bubble.update(delta);
            if (!bubble.active) {
                // If bubble became inactive during update, it means it escaped (went off screen)
                if (this.onEscape) this.onEscape(bubble);
                this.despawn(bubble, i);
            }
        }
    }

    spawn() {
        let bubble = this.pool.pop();
        if (!bubble) {
            bubble = new Bubble(this.getRandomType());
        }

        const x = Math.random() * (this.gameWidth - 60) + 30; // Padding
        const y = this.gameHeight + 50; // Start below screen

        bubble.reset(x, y, this.getRandomType());
        this.bubbles.push(bubble);
        
        return bubble;
    }

    despawn(bubble, index) {
        bubble.active = false;
        // Remove from active list
        if (index !== undefined) {
            this.bubbles.splice(index, 1);
        } else {
            const idx = this.bubbles.indexOf(bubble);
            if (idx > -1) this.bubbles.splice(idx, 1);
        }
        
        // Return to pool
        // We need to remove it from the parent container in the main Game loop or here if we had reference
        if (bubble.parent) {
            bubble.parent.removeChild(bubble);
        }
        this.pool.push(bubble);
    }

    getRandomType() {
        const rand = Math.random();
        if (rand < 0.05) return BUBBLE_TYPES.GOLDEN;
        if (rand < 0.10) return BUBBLE_TYPES.BOMB;
        if (rand < 0.15) return BUBBLE_TYPES.SLOW;
        return BUBBLE_TYPES.NORMAL;
    }
    
    resize(width, height) {
        this.gameWidth = width;
        this.gameHeight = height;
    }
}
