// Particle Effects and Visual Enhancements
class ParticleSystem {
    constructor() {
        this.particles = [];
        this.canvas = null;
        this.ctx = null;
        this.animationId = null;
        this.isEnabled = true;
        
        this.initCanvas();
        this.bindEvents();
        this.start();
    }
    
    initCanvas() {
        // Create floating canvas for particles
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'particle-canvas';
        this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
            opacity: 0.6;
        `;
        document.body.appendChild(this.canvas);
        
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        // Resize handler
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    bindEvents() {
        // Create particles on task completion
        document.addEventListener('taskCompleted', (e) => {
            this.celebrationBurst(e.detail.element);
        });
        
        // Create particles on task creation
        document.addEventListener('taskCreated', (e) => {
            this.createTaskParticles(e.detail.element);
        });
        
        // Mouse interaction particles
        document.addEventListener('mousemove', (e) => {
            if (Math.random() < 0.02) { // 2% chance
                this.createMouseParticle(e.clientX, e.clientY);
            }
        });
        
        // Click particles
        document.addEventListener('click', (e) => {
            this.createClickBurst(e.clientX, e.clientY);
        });
    }
    
    celebrationBurst(element) {
        if (!element) return;
        
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // Create multiple celebration particles
        for (let i = 0; i < 20; i++) {
            this.particles.push(new CelebrationParticle(centerX, centerY));
        }
        
        // Create confetti
        for (let i = 0; i < 15; i++) {
            this.particles.push(new ConfettiParticle(centerX, centerY));
        }
    }
    
    createTaskParticles(element) {
        if (!element) return;
        
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // Create gentle sparkle effect
        for (let i = 0; i < 8; i++) {
            this.particles.push(new SparkleParticle(centerX, centerY));
        }
    }
    
    createMouseParticle(x, y) {
        if (this.particles.length < 50) { // Limit particles
            this.particles.push(new TrailParticle(x, y));
        }
    }
    
    createClickBurst(x, y) {
        for (let i = 0; i < 5; i++) {
            this.particles.push(new ClickParticle(x, y));
        }
    }
    
    // Floating background particles
    createBackgroundParticles() {
        if (this.particles.length < 30) {
            this.particles.push(new FloatingParticle());
        }
    }
    
    update() {
        // Update all particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.update();
            
            if (particle.isDead()) {
                this.particles.splice(i, 1);
            }
        }
        
        // Add background particles occasionally
        if (Math.random() < 0.01) {
            this.createBackgroundParticles();
        }
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Render all particles
        this.particles.forEach(particle => {
            particle.render(this.ctx);
        });
    }
    
    animate() {
        if (!this.isEnabled) return;
        
        this.update();
        this.render();
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    start() {
        this.animate();
    }
    
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    toggle() {
        this.isEnabled = !this.isEnabled;
        if (this.isEnabled) {
            this.start();
        } else {
            this.stop();
        }
    }
    
    destroy() {
        this.stop();
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
    }
}

// Base Particle Class
class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.life = 1.0;
        this.decay = 0.02;
        this.size = 2;
        this.color = '#00ffff';
        this.alpha = 1;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
        this.alpha = this.life;
    }
    
    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    isDead() {
        return this.life <= 0;
    }
}

// Celebration Particles (for task completion)
class CelebrationParticle extends Particle {
    constructor(x, y) {
        super(x, y);
        
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 4;
        
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - 2; // Slight upward bias
        this.size = 3 + Math.random() * 3;
        this.decay = 0.015;
        this.gravity = 0.1;
        
        // Celebration colors
        const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    
    update() {
        super.update();
        this.vy += this.gravity;
    }
}

// Confetti Particles
class ConfettiParticle extends Particle {
    constructor(x, y) {
        super(x, y);
        
        this.vx = (Math.random() - 0.5) * 8;
        this.vy = -Math.random() * 8 - 2;
        this.width = 4 + Math.random() * 4;
        this.height = 8 + Math.random() * 8;
        this.rotation = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 0.2;
        this.gravity = 0.15;
        this.decay = 0.01;
        
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    
    update() {
        super.update();
        this.vy += this.gravity;
        this.rotation += this.rotationSpeed;
    }
    
    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.restore();
    }
}

// Sparkle Particles (for task creation)
class SparkleParticle extends Particle {
    constructor(x, y) {
        super(x, y);
        
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 2;
        
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.size = 1 + Math.random() * 2;
        this.decay = 0.02;
        this.pulseSpeed = 0.1;
        this.pulseOffset = Math.random() * Math.PI * 2;
        
        this.color = '#FFD700'; // Gold sparkle
    }
    
    update() {
        super.update();
        // Pulsing effect
        this.size = (1 + Math.random() * 2) * (1 + Math.sin(Date.now() * this.pulseSpeed + this.pulseOffset) * 0.3);
    }
}

// Mouse Trail Particles
class TrailParticle extends Particle {
    constructor(x, y) {
        super(x, y);
        
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.size = 1 + Math.random();
        this.decay = 0.05;
        
        // Theme-based colors
        const theme = document.body.getAttribute('data-theme') || 'neon';
        const themeColors = {
            neon: ['#00ffff', '#ff00ff', '#ffff00'],
            ocean: ['#38bdf8', '#0ea5e9', '#06b6d4'],
            sunset: ['#fb923c', '#f97316', '#fbbf24'],
            forest: ['#4ade80', '#22c55e', '#84cc16'],
            dark: ['#8b5cf6', '#a855f7', '#c084fc'],
            light: ['#3b82f6', '#1d4ed8', '#6366f1']
        };
        
        const colors = themeColors[theme] || themeColors.neon;
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }
}

// Click Burst Particles
class ClickParticle extends Particle {
    constructor(x, y) {
        super(x, y);
        
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 3;
        
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.size = 2 + Math.random() * 2;
        this.decay = 0.03;
        
        this.color = '#ffffff';
    }
}

// Floating Background Particles
class FloatingParticle extends Particle {
    constructor() {
        super(
            Math.random() * window.innerWidth,
            Math.random() * window.innerHeight
        );
        
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = 1 + Math.random() * 2;
        this.decay = 0.001; // Very slow decay
        this.pulseSpeed = 0.02 + Math.random() * 0.02;
        this.pulseOffset = Math.random() * Math.PI * 2;
        
        this.color = 'rgba(255, 255, 255, 0.3)';
    }
    
    update() {
        super.update();
        
        // Wrap around screen
        if (this.x < 0) this.x = window.innerWidth;
        if (this.x > window.innerWidth) this.x = 0;
        if (this.y < 0) this.y = window.innerHeight;
        if (this.y > window.innerHeight) this.y = 0;
        
        // Gentle pulsing
        this.alpha = 0.3 + Math.sin(Date.now() * this.pulseSpeed + this.pulseOffset) * 0.2;
    }
}

// Initialize particle system
let particleSystem = null;

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ParticleSystem, Particle };
}