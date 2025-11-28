export class InputManager {
    constructor(game) {
        this.game = game;
        this.stage = game.app.stage;
        
        // Enable interactivity on the stage
        this.stage.eventMode = 'static';
        this.stage.hitArea = this.game.app.screen;
        
        this.stage.on('pointerdown', (e) => this.onPointerDown(e));
    }

    onPointerDown(e) {
        const globalPos = e.global;
        
        // Check collision with bubbles
        // We iterate backwards to hit top-most bubbles first
        const bubbles = this.game.spawner.bubbles;
        let hit = false;

        for (let i = bubbles.length - 1; i >= 0; i--) {
            const bubble = bubbles[i];
            if (!bubble.active) continue;

            // Simple circle collision check
            const dx = globalPos.x - bubble.x;
            const dy = globalPos.y - bubble.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Add a bit of padding to make tapping easier
            if (distance < bubble.radius * 1.2) {
                this.game.onBubblePop(bubble);
                hit = true;
                break; // Only pop one bubble per tap? Or allow multi-pop if overlapping? 
                       // Usually one per tap is better to prevent accidental double pops.
            }
        }

        if (!hit) {
            this.game.onMiss(globalPos);
        }
    }
}
