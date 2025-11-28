import { Container, Graphics, Text, TextStyle } from 'pixi.js';

export const BUBBLE_TYPES = {
    NORMAL: 'normal',
    GOLDEN: 'golden',
    SLOW: 'slow',
    BOMB: 'bomb'
};

const TYPE_CONFIG = {
    [BUBBLE_TYPES.NORMAL]: { color: 0x00FFFF, score: 10, radius: 30, speedMult: 1 },
    [BUBBLE_TYPES.GOLDEN]: { color: 0xFFD700, score: 50, radius: 25, speedMult: 1.5 },
    [BUBBLE_TYPES.SLOW]: { color: 0x00FF00, score: 20, radius: 35, speedMult: 0.8 },
    [BUBBLE_TYPES.BOMB]: { color: 0xFF0000, score: -50, radius: 40, speedMult: 1.2 }
};

export class Bubble extends Container {
    constructor(type = BUBBLE_TYPES.NORMAL) {
        super();
        this.type = type;
        this.config = TYPE_CONFIG[type];
        this.radius = this.config.radius;
        
        this.vx = 0;
        this.vy = 0;
        this.wobbleOffset = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.05 + Math.random() * 0.05;
        this.active = false;

        this.createGraphics();
        // this.interactive = true; // Disable interaction to let InputManager handle it via stage
    }

    createGraphics() {
        const gfx = new Graphics();
        const radius = this.radius;

        // 1. Base Fill (Semi-transparent body)
        gfx.circle(0, 0, radius);
        gfx.fill({ color: this.config.color, alpha: 0.2 });

        // 2. Inner Volume (Darker/More saturated center to simulate depth)
        gfx.circle(0, 0, radius * 0.85);
        gfx.fill({ color: this.config.color, alpha: 0.3 });

        // 3. Bottom Shadow/Reflection (Simulates light passing through)
        gfx.ellipse(0, radius * 0.5, radius * 0.6, radius * 0.3);
        gfx.fill({ color: this.config.color, alpha: 0.4 });

        // 4. Rim Lighting (Outer glow/stroke)
        gfx.stroke({ width: 2, color: 0xFFFFFF, alpha: 0.3 });
        
        // 5. Main Specular Highlight (Top Left - Crisp)
        // We rotate the highlight container or just draw it offset
        gfx.ellipse(-radius * 0.35, -radius * 0.35, radius * 0.2, radius * 0.12);
        gfx.fill({ color: 0xFFFFFF, alpha: 0.9 });
        
        // 6. Secondary Highlight (Top Left - Soft)
        gfx.circle(-radius * 0.35, -radius * 0.35, radius * 0.1);
        gfx.fill({ color: 0xFFFFFF, alpha: 0.5 });

        // 7. Small Secondary Reflection (Bottom Right)
        gfx.circle(radius * 0.4, radius * 0.4, radius * 0.05);
        gfx.fill({ color: 0xFFFFFF, alpha: 0.3 });

        // Rotate the highlight slightly for style (optional, but ellipse rotation is manual in Pixi Graphics usually)
        // Since we drew ellipses axis-aligned, let's just leave them or use a container for rotation if needed.
        // For now, this static drawing is fine.

        this.addChild(gfx);
    }

    reset(x, y, type) {
        this.type = type;
        this.config = TYPE_CONFIG[type];
        this.radius = this.config.radius; // In a real pool, we might need to redraw if radius changes drastically
        
        // For simplicity, we redraw if type changes, or just have one generic graphic and tint it.
        // Let's just clear and redraw for now to be safe and support different sizes.
        this.removeChildren();
        this.createGraphics();

        this.x = x;
        this.y = y;
        this.active = true;
        
        // Random upward speed
        this.vy = -(1 + Math.random() * 1.5) * this.config.speedMult;
        this.vx = 0;
    }

    update(delta) {
        if (!this.active) return;

        this.y += this.vy * delta;
        
        // Wobble effect
        this.x += Math.sin(this.wobbleOffset) * 0.5 * delta;
        this.wobbleOffset += this.wobbleSpeed * delta;

        // Check bounds (if it goes off top)
        if (this.y < -this.radius * 2) {
            this.active = false;
            // Trigger "missed" event if needed
        }
    }
}
