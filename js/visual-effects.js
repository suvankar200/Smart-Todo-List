// 3D Visual Effects and Animations
class VisualEffects {
    constructor() {
        this.isEnabled = true;
        this.animationQueue = [];
        
        this.initEffects();
        this.bindEvents();
    }
    
    initEffects() {
        // Add CSS for 3D effects
        this.injectStyles();
        
        // Initialize floating elements
        this.createFloatingElements();
        
        // Start ambient animations
        this.startAmbientAnimations();
    }
    
    injectStyles() {
        const style = document.createElement('style');
        style.textContent = `
            /* 3D Transform Effects */
            .task-item {
                transform-style: preserve-3d;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                position: relative;
                overflow: visible;
            }
            
            .task-item:hover {
                transform: translateY(-5px) rotateX(5deg) scale(1.02);
                box-shadow: 0 15px 35px rgba(0, 255, 255, 0.3);
                z-index: 10;
            }
            
            .task-item.completed {
                animation: taskComplete 0.8s ease-out;
            }
            
            @keyframes taskComplete {
                0% { transform: scale(1) rotateY(0deg); }
                25% { transform: scale(1.1) rotateY(5deg); }
                50% { transform: scale(0.95) rotateY(-5deg); }
                75% { transform: scale(1.05) rotateY(2deg); }
                100% { transform: scale(1) rotateY(0deg); }
            }
            
            /* Floating Background Elements */
            .floating-shape {
                position: fixed;
                pointer-events: none;
                opacity: 0.1;
                z-index: 0;
                animation: float 10s infinite ease-in-out;
            }
            
            .floating-shape.circle {
                border-radius: 50%;
                background: linear-gradient(45deg, var(--primary-color), var(--secondary-color));
            }
            
            .floating-shape.triangle {
                width: 0;
                height: 0;
                border-left: 20px solid transparent;
                border-right: 20px solid transparent;
                border-bottom: 35px solid var(--accent-color);
            }
            
            .floating-shape.square {
                background: linear-gradient(45deg, var(--primary-color), transparent);
                transform: rotate(45deg);
            }
            
            @keyframes float {
                0%, 100% { transform: translateY(0px) rotate(0deg); }
                25% { transform: translateY(-20px) rotate(5deg); }
                50% { transform: translateY(-10px) rotate(-5deg); }
                75% { transform: translateY(-15px) rotate(3deg); }
            }
            
            /* Ripple Effect */
            .ripple {
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                pointer-events: none;
                animation: ripple 0.6s ease-out;
            }
            
            @keyframes ripple {
                from {
                    width: 0;
                    height: 0;
                    opacity: 1;
                }
                to {
                    width: 200px;
                    height: 200px;
                    opacity: 0;
                }
            }
            
            /* Holographic Effect */
            .holographic {
                position: relative;
                background: linear-gradient(
                    45deg,
                    rgba(0, 255, 255, 0.1),
                    rgba(255, 0, 255, 0.1),
                    rgba(255, 255, 0, 0.1)
                );
                background-size: 400% 400%;
                animation: holographic 3s ease-in-out infinite;
            }
            
            @keyframes holographic {
                0%, 100% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
            }
            
            /* Glitch Effect */
            .glitch {
                position: relative;
                animation: glitch 0.3s ease-in-out;
            }
            
            @keyframes glitch {
                0%, 100% { transform: translate(0); }
                20% { transform: translate(-2px, 2px); }
                40% { transform: translate(-2px, -2px); }
                60% { transform: translate(2px, 2px); }
                80% { transform: translate(2px, -2px); }
            }
            
            /* Neon Glow Pulse */
            .neon-pulse {
                animation: neonPulse 2s ease-in-out infinite;
            }
            
            @keyframes neonPulse {
                0%, 100% { 
                    box-shadow: 0 0 5px var(--primary-color);
                    filter: brightness(1);
                }
                50% { 
                    box-shadow: 0 0 20px var(--primary-color), 0 0 30px var(--primary-color);
                    filter: brightness(1.2);
                }
            }
            
            /* Morphing Shapes */
            .morphing-bg {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: -1;
                opacity: 0.03;
            }
            
            .morphing-shape {
                position: absolute;
                background: linear-gradient(45deg, var(--primary-color), var(--secondary-color));
                border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;
                animation: morph 15s ease-in-out infinite;
            }
            
            @keyframes morph {
                0%, 100% {
                    border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;
                    transform: translate3d(0, 0, 0) rotateZ(0deg);
                }
                25% {
                    border-radius: 58% 42% 75% 25% / 76% 46% 54% 24%;
                    transform: translate3d(30px, -50px, 0) rotateZ(90deg);
                }
                50% {
                    border-radius: 50% 50% 33% 67% / 55% 27% 73% 45%;
                    transform: translate3d(-20px, 20px, 0) rotateZ(180deg);
                }
                75% {
                    border-radius: 33% 67% 58% 42% / 63% 68% 32% 37%;
                    transform: translate3d(20px, -20px, 0) rotateZ(270deg);
                }
            }
            
            /* Text Effects */
            .text-glow {
                text-shadow: 0 0 10px var(--primary-color);
                animation: textGlow 2s ease-in-out infinite alternate;
            }
            
            @keyframes textGlow {
                from { text-shadow: 0 0 10px var(--primary-color); }
                to { text-shadow: 0 0 20px var(--primary-color), 0 0 30px var(--primary-color); }
            }
            
            /* Button Effects */
            .cyber-button {
                position: relative;
                overflow: hidden;
                background: transparent;
                border: 2px solid var(--primary-color);
                transition: all 0.3s ease;
            }
            
            .cyber-button::before {
                content: '';
                position: absolute;
                top: 0;
                left: -100%;
                width: 100%;
                height: 100%;
                background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
                transition: left 0.5s;
            }
            
            .cyber-button:hover::before {
                left: 100%;
            }
            
            /* Loading Animation */
            .cyber-loading {
                position: relative;
                overflow: hidden;
            }
            
            .cyber-loading::after {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 2px;
                background: var(--primary-color);
                animation: loading 1.5s ease-in-out infinite;
            }
            
            @keyframes loading {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
            }
        `;
        document.head.appendChild(style);
    }
    
    createFloatingElements() {
        const container = document.createElement('div');
        container.className = 'morphing-bg';
        document.body.appendChild(container);
        
        // Create morphing background shapes
        for (let i = 0; i < 3; i++) {
            const shape = document.createElement('div');
            shape.className = 'morphing-shape';
            shape.style.cssText = `
                width: ${100 + Math.random() * 200}px;
                height: ${100 + Math.random() * 200}px;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation-delay: ${i * 5}s;
            `;
            container.appendChild(shape);
        }
        
        // Create floating geometric shapes
        for (let i = 0; i < 15; i++) {
            this.createFloatingShape();
        }
    }
    
    createFloatingShape() {
        const shapes = ['circle', 'triangle', 'square'];
        const shape = document.createElement('div');
        const shapeType = shapes[Math.floor(Math.random() * shapes.length)];
        
        shape.className = `floating-shape ${shapeType}`;
        
        const size = 20 + Math.random() * 40;
        shape.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${Math.random() * window.innerWidth}px;
            top: ${Math.random() * window.innerHeight}px;
            animation-delay: ${Math.random() * 10}s;
            animation-duration: ${8 + Math.random() * 6}s;
        `;
        
        document.body.appendChild(shape);
        
        // Remove after animation
        setTimeout(() => {
            if (shape.parentNode) {
                shape.parentNode.removeChild(shape);
                if (this.isEnabled) {
                    this.createFloatingShape(); // Create new one
                }
            }
        }, 20000);
    }
    
    bindEvents() {
        // Add ripple effect to clicks
        document.addEventListener('click', (e) => {
            this.createRipple(e.clientX, e.clientY);
        });
        
        // Add effects to task interactions
        document.addEventListener('taskCompleted', (e) => {
            this.taskCompleteEffect(e.detail.element);
        });
        
        document.addEventListener('taskCreated', (e) => {
            this.taskCreateEffect(e.detail.element);
        });
        
        document.addEventListener('taskDeleted', (e) => {
            this.taskDeleteEffect(e.detail.element);
        });
    }
    
    createRipple(x, y) {
        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        ripple.style.cssText = `
            left: ${x - 100}px;
            top: ${y - 100}px;
            z-index: 1000;
        `;
        
        document.body.appendChild(ripple);
        
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 600);
    }
    
    taskCompleteEffect(element) {
        if (!element) return;
        
        // Add completion animation
        element.classList.add('completed');
        
        // Add holographic effect temporarily
        element.classList.add('holographic');
        setTimeout(() => {
            element.classList.remove('holographic');
        }, 2000);
        
        // Create celebration burst
        this.createCelebrationBurst(element);
    }
    
    taskCreateEffect(element) {
        if (!element) return;
        
        // Add entrance animation
        element.style.transform = 'scale(0) rotateY(180deg)';
        element.style.opacity = '0';
        
        setTimeout(() => {
            element.style.transition = 'all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            element.style.transform = 'scale(1) rotateY(0deg)';
            element.style.opacity = '1';
        }, 50);
        
        // Add glow effect temporarily
        element.classList.add('neon-pulse');
        setTimeout(() => {
            element.classList.remove('neon-pulse');
        }, 2000);
    }
    
    taskDeleteEffect(element) {
        if (!element) return;
        
        // Add glitch effect before removal
        element.classList.add('glitch');
        
        setTimeout(() => {
            element.style.transition = 'all 0.3s ease-out';
            element.style.transform = 'scale(0) rotateX(90deg)';
            element.style.opacity = '0';
        }, 300);
    }
    
    createCelebrationBurst(element) {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // Create multiple sparkle elements
        for (let i = 0; i < 12; i++) {
            const sparkle = document.createElement('div');
            sparkle.style.cssText = `
                position: fixed;
                width: 4px;
                height: 4px;
                background: var(--primary-color);
                border-radius: 50%;
                left: ${centerX}px;
                top: ${centerY}px;
                z-index: 1000;
                pointer-events: none;
                box-shadow: 0 0 10px var(--primary-color);
            `;
            
            document.body.appendChild(sparkle);
            
            // Animate sparkle
            const angle = (i / 12) * Math.PI * 2;
            const distance = 50 + Math.random() * 50;
            const targetX = centerX + Math.cos(angle) * distance;
            const targetY = centerY + Math.sin(angle) * distance;
            
            sparkle.style.transition = 'all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            setTimeout(() => {
                sparkle.style.left = targetX + 'px';
                sparkle.style.top = targetY + 'px';
                sparkle.style.opacity = '0';
                sparkle.style.transform = 'scale(2)';
            }, 50);
            
            setTimeout(() => {
                if (sparkle.parentNode) {
                    sparkle.parentNode.removeChild(sparkle);
                }
            }, 1000);
        }
    }
    
    startAmbientAnimations() {
        // Random glitch effects on UI elements
        setInterval(() => {
            if (!this.isEnabled || Math.random() > 0.1) return;
            
            const elements = document.querySelectorAll('.task-item, .control-button');
            if (elements.length > 0) {
                const element = elements[Math.floor(Math.random() * elements.length)];
                element.classList.add('glitch');
                setTimeout(() => {
                    element.classList.remove('glitch');
                }, 300);
            }
        }, 10000);
        
        // Random neon pulse on buttons
        setInterval(() => {
            if (!this.isEnabled || Math.random() > 0.2) return;
            
            const buttons = document.querySelectorAll('button');
            if (buttons.length > 0) {
                const button = buttons[Math.floor(Math.random() * buttons.length)];
                button.classList.add('neon-pulse');
                setTimeout(() => {
                    button.classList.remove('neon-pulse');
                }, 2000);
            }
        }, 5000);
    }
    
    // Screen shake effect
    screenShake(duration = 500, intensity = 10) {
        const container = document.querySelector('.container');
        if (!container) return;
        
        const startTime = Date.now();
        const originalTransform = container.style.transform;
        
        const shake = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress >= 1) {
                container.style.transform = originalTransform;
                return;
            }
            
            const currentIntensity = intensity * (1 - progress);
            const x = (Math.random() - 0.5) * currentIntensity;
            const y = (Math.random() - 0.5) * currentIntensity;
            
            container.style.transform = `translate(${x}px, ${y}px) ${originalTransform}`;
            requestAnimationFrame(shake);
        };
        
        shake();
    }
    
    // Apply cyber styling to elements
    applyCyberStyling(element, type = 'button') {
        if (type === 'button') {
            element.classList.add('cyber-button');
        } else if (type === 'text') {
            element.classList.add('text-glow');
        } else if (type === 'loading') {
            element.classList.add('cyber-loading');
        }
    }
    
    toggle() {
        this.isEnabled = !this.isEnabled;
        
        // Toggle visual effects
        const effects = document.querySelectorAll('.floating-shape, .morphing-bg');
        effects.forEach(el => {
            el.style.display = this.isEnabled ? 'block' : 'none';
        });
    }
    
    destroy() {
        // Clean up all effects
        const effects = document.querySelectorAll('.floating-shape, .morphing-bg, .ripple');
        effects.forEach(el => {
            if (el.parentNode) {
                el.parentNode.removeChild(el);
            }
        });
    }
}

// Initialize visual effects
let visualEffects = null;

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { VisualEffects };
}