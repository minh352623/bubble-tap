import { Container, Text, TextStyle, Graphics } from 'pixi.js';

export class UI extends Container {
    constructor(gameWidth, gameHeight) {
        super();
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        
        this.score = 0;
        this.combo = 0;

        this.createHUD();
        this.createStartScreen();
        this.createGameOverScreen();
    }

    createHUD() {
        const style = new TextStyle({
            fontFamily: 'Arial',
            fontSize: 36,
            fontWeight: 'bold',
            fill: '#ffffff',
            dropShadow: true,
            dropShadowColor: '#000000',
            dropShadowBlur: 4,
            dropShadowAngle: Math.PI / 6,
            dropShadowDistance: 6,
        });

        this.scoreText = new Text({ text: 'Score: 0', style });
        this.scoreText.x = 20;
        this.scoreText.y = 20;
        this.addChild(this.scoreText);

        this.comboText = new Text({ text: '', style: { ...style, fontSize: 24, fill: '#FFFF00' } });
        this.comboText.x = 20;
        this.comboText.y = 70;
        this.addChild(this.comboText);
    }

    createStartScreen() {
        this.startScreen = new Container();
        
        const bg = new Graphics();
        bg.rect(0, 0, this.gameWidth, this.gameHeight);
        bg.fill({ color: 0x000000, alpha: 0.7 });
        this.startScreen.addChild(bg);

        const titleStyle = new TextStyle({
            fontFamily: 'Arial',
            fontSize: 50,
            fontWeight: 'bold',
            fill: '#00ff99', // Gradient removed to fix v8 crash
            stroke: '#4a1850',
            strokeThickness: 5,
            dropShadow: true,
            dropShadowColor: '#000000',
            dropShadowBlur: 4,
            dropShadowAngle: Math.PI / 6,
            dropShadowDistance: 6,
        });

        const title = new Text({ text: 'BUBBLE TAP', style: titleStyle });
        title.anchor.set(0.5);
        title.x = this.gameWidth / 2;
        title.y = this.gameHeight / 3;
        this.startScreen.addChild(title);

        const subStyle = new TextStyle({
            fontFamily: 'Arial',
            fontSize: 24,
            fill: '#ffffff',
        });

        const startText = new Text({ text: 'Tap to Start', style: subStyle });
        startText.anchor.set(0.5);
        startText.x = this.gameWidth / 2;
        startText.y = this.gameHeight / 2;
        
        // Pulse animation helper
        this.startText = startText;
        
        this.startScreen.addChild(startText);
        this.addChild(this.startScreen);
    }

    createGameOverScreen() {
        this.gameOverScreen = new Container();
        this.gameOverScreen.visible = false;

        const bg = new Graphics();
        bg.rect(0, 0, this.gameWidth, this.gameHeight);
        bg.fill({ color: 0x000000, alpha: 0.8 });
        this.gameOverScreen.addChild(bg);

        const style = new TextStyle({
            fontFamily: 'Arial',
            fontSize: 40,
            fill: '#FF0000',
            fontWeight: 'bold'
        });

        const text = new Text({ text: 'GAME OVER', style });
        text.anchor.set(0.5);
        text.x = this.gameWidth / 2;
        text.y = this.gameHeight / 3;
        this.gameOverScreen.addChild(text);

        this.finalScoreText = new Text({ text: 'Score: 0', style: { ...style, fontSize: 30, fill: '#FFFFFF' } });
        this.finalScoreText.anchor.set(0.5);
        this.finalScoreText.x = this.gameWidth / 2;
        this.finalScoreText.y = this.gameHeight / 2;
        this.gameOverScreen.addChild(this.finalScoreText);

        const restartText = new Text({ text: 'Tap to Restart', style: { ...style, fontSize: 20, fill: '#AAAAAA' } });
        restartText.anchor.set(0.5);
        restartText.x = this.gameWidth / 2;
        restartText.y = this.gameHeight / 2 + 60;
        this.gameOverScreen.addChild(restartText);

        this.addChild(this.gameOverScreen);
    }

    updateScore(score) {
        this.score = score;
        this.scoreText.text = `Score: ${score}`;
    }

    updateCombo(combo) {
        this.combo = combo;
        if (combo > 1) {
            this.comboText.text = `Combo x${combo}`;
            this.comboText.visible = true;
        } else {
            this.comboText.visible = false;
        }
    }

    showStart() {
        this.startScreen.visible = true;
        this.gameOverScreen.visible = false;
        this.scoreText.visible = false;
    }

    showGame() {
        this.startScreen.visible = false;
        this.gameOverScreen.visible = false;
        this.scoreText.visible = true;
    }

    showGameOver(score) {
        this.startScreen.visible = false;
        this.gameOverScreen.visible = true;
        this.scoreText.visible = false;
        this.finalScoreText.text = `Final Score: ${score}`;
    }

    resize(width, height) {
        this.gameWidth = width;
        this.gameHeight = height;
        
        // Reposition elements
        // (Simplified for brevity, ideally we'd have a layout manager)
        this.startScreen.children[0].width = width;
        this.startScreen.children[0].height = height;
        this.startScreen.children[1].x = width / 2;
        this.startScreen.children[1].y = height / 3;
        this.startScreen.children[2].x = width / 2;
        this.startScreen.children[2].y = height / 2;

        this.gameOverScreen.children[0].width = width;
        this.gameOverScreen.children[0].height = height;
        this.gameOverScreen.children[1].x = width / 2;
        this.gameOverScreen.children[1].y = height / 3;
        this.gameOverScreen.children[2].x = width / 2;
        this.gameOverScreen.children[2].y = height / 2;
        this.gameOverScreen.children[3].x = width / 2;
        this.gameOverScreen.children[3].y = height / 2 + 60;
    }
}
