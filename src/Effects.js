import { Container, Graphics } from 'pixi.js';

export class Effects extends Container {
    constructor() {
        super();
        this.particles = [];
        this.pool = [];
    }

    createExplosion(x, y, color) {
        const count = 10;
        for (let i = 0; i < count; i++) {
            this.spawnParticle(x, y, color);
        }
    }

    spawnParticle(x, y, color) {
        let p = this.pool.pop();
        if (!p) {
            p = new Graphics();
            p.circle(0, 0, 4);
            p.fill({ color: 0xFFFFFF }); // We'll tint it
            this.addChild(p);
        } else {
            p.visible = true;
            p.alpha = 1;
        }

        p.x = x;
        p.y = y;
        p.tint = color;
        
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 4;
        
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        p.life = 1.0;
        p.decay = 0.02 + Math.random() * 0.03;

        this.particles.push(p);
    }

    update(delta) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * delta;
            p.y += p.vy * delta;
            p.life -= p.decay * delta;
            p.alpha = p.life;

            if (p.life <= 0) {
                p.visible = false;
                this.pool.push(p);
                this.particles.splice(i, 1);
            }
        }
    }
}
