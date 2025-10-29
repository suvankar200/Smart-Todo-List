// Theme Manager
class ThemeManager {
    constructor() {
        this.currentTheme = storage.loadTheme();
        this.themes = this.getAvailableThemes();
        this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        this.initializeTheme();
        this.setupEventListeners();
    }
    
    getAvailableThemes() {
        return {
            neon: {
                name: 'Neon Tech',
                icon: '🌈',
                description: 'Cyberpunk-inspired neon colors',
                category: 'colorful'
            },
            ocean: {
                name: 'Ocean Blue',
                icon: '🌊',
                description: 'Calming ocean blues',
                category: 'cool'
            },
            sunset: {
                name: 'Sunset Orange',
                icon: '🌅',
                description: 'Warm sunset oranges',
                category: 'warm'
            },
            forest: {
                name: 'Forest Green',
                icon: '🌲',
                description: 'Natural forest greens',
                category: 'nature'
            },
            dark: {
                name: 'Dark Mode',
                icon: '🌙',
                description: 'Classic dark theme',
                category: 'standard'
            },
            light: {
                name: 'Light Mode',
                icon: '☀️',
                description: 'Clean light theme',
                category: 'standard'
            }
        };
    }
    
    initializeTheme() {
        // Auto-detect system theme if not set
        if (!this.currentTheme || this.currentTheme === 'auto') {
            this.currentTheme = this.mediaQuery.matches ? 'dark' : 'light';
        }
        
        this.applyTheme(this.currentTheme);
        this.updateThemeSelector();
    }
    
    setupEventListeners() {
        // Theme selector dropdown
        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                this.setTheme(e.target.value);
            });
        }
        
        // Listen for system theme changes
        this.mediaQuery.addEventListener('change', (e) => {
            if (this.currentTheme === 'auto') {
                const newTheme = e.matches ? 'dark' : 'light';
                this.applyTheme(newTheme);
            }
        });
        
        // Keyboard shortcuts for theme switching
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey) {
                switch (e.key) {
                    case 'T':
                        e.preventDefault();
                        this.cycleTheme();
                        break;
                    case 'D':
                        e.preventDefault();
                        this.setTheme('dark');
                        break;
                    case 'L':
                        e.preventDefault();
                        this.setTheme('light');
                        break;
                }
            }
        });
    }
    
    setTheme(themeName) {
        if (!this.themes[themeName]) {
            console.warn(`Theme "${themeName}" not found`);
            return false;
        }
        
        this.currentTheme = themeName;
        this.applyTheme(themeName);
        this.updateThemeSelector();
        this.saveTheme();
        
        // Show notification
        const theme = this.themes[themeName];
        Utils.showToast(`${theme.icon} Changed to ${theme.name}`, 'success');
        
        // Analytics tracking
        this.trackThemeChange(themeName);
        
        return true;
    }
    
    applyTheme(themeName) {
        // Remove all theme classes
        Object.keys(this.themes).forEach(theme => {
            document.body.classList.remove(`theme-${theme}`);
        });
        
        // Apply new theme
        document.body.setAttribute('data-theme', themeName);
        document.body.classList.add(`theme-${themeName}`);
        
        // Update meta theme-color for mobile browsers
        this.updateThemeColor(themeName);
        
        // Animate theme transition
        this.animateThemeChange();
    }
    
    updateThemeColor(themeName) {
        const themeColors = {
            neon: '#0f0f23',
            ocean: '#0c4a6e',
            sunset: '#7c2d12',
            forest: '#14532d',
            dark: '#111827',
            light: '#f8fafc'
        };
        
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        
        metaThemeColor.content = themeColors[themeName] || themeColors.neon;
    }
    
    animateThemeChange() {
        // Add transition class
        document.body.classList.add('theme-transitioning');
        
        // Remove after animation
        setTimeout(() => {
            document.body.classList.remove('theme-transitioning');
        }, 300);
    }
    
    updateThemeSelector() {
        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) {
            themeSelect.value = this.currentTheme;
        }
    }
    
    cycleTheme() {
        const themeNames = Object.keys(this.themes);
        const currentIndex = themeNames.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % themeNames.length;
        const nextTheme = themeNames[nextIndex];
        
        this.setTheme(nextTheme);
    }
    
    getThemeInfo(themeName = this.currentTheme) {
        return this.themes[themeName] || null;
    }
    
    getSystemTheme() {
        return this.mediaQuery.matches ? 'dark' : 'light';
    }
    
    isSystemTheme() {
        return this.currentTheme === this.getSystemTheme();
    }
    
    saveTheme() {
        storage.saveTheme(this.currentTheme);
    }
    
    trackThemeChange(themeName) {
        // Track theme usage for analytics
        try {
            const themeStats = storage.get('theme_stats', {});
            if (!themeStats[themeName]) {
                themeStats[themeName] = 0;
            }
            themeStats[themeName]++;
            themeStats.lastChanged = new Date().toISOString();
            storage.set('theme_stats', themeStats);
        } catch (error) {
            console.warn('Failed to track theme change:', error);
        }
    }
    
    // Theme scheduling (auto-switch based on time)
    enableAutoTheme(schedule = null) {
        const defaultSchedule = {
            light: { start: '06:00', end: '18:00' },
            dark: { start: '18:00', end: '06:00' }
        };
        
        this.schedule = schedule || defaultSchedule;
        this.startAutoTheme();
    }
    
    startAutoTheme() {
        // Check every minute
        this.autoThemeInterval = setInterval(() => {
            this.checkAutoTheme();
        }, 60000);
        
        // Check immediately
        this.checkAutoTheme();
    }
    
    checkAutoTheme() {
        if (!this.schedule) return;
        
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        
        const lightStart = this.schedule.light.start;
        const lightEnd = this.schedule.light.end;
        
        const shouldBeLightTheme = this.isTimeBetween(currentTime, lightStart, lightEnd);
        const targetTheme = shouldBeLightTheme ? 'light' : 'dark';
        
        if (this.currentTheme !== targetTheme) {
            this.setTheme(targetTheme);
            Utils.showToast(`🕐 Auto-switched to ${targetTheme} theme`, 'info');
        }
    }
    
    isTimeBetween(time, start, end) {
        const timeMinutes = this.timeToMinutes(time);
        const startMinutes = this.timeToMinutes(start);
        const endMinutes = this.timeToMinutes(end);
        
        if (startMinutes <= endMinutes) {
            return timeMinutes >= startMinutes && timeMinutes <= endMinutes;
        } else {
            // Crosses midnight
            return timeMinutes >= startMinutes || timeMinutes <= endMinutes;
        }
    }
    
    timeToMinutes(time) {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    }
    
    stopAutoTheme() {
        if (this.autoThemeInterval) {
            clearInterval(this.autoThemeInterval);
            this.autoThemeInterval = null;
        }
    }
    
    // Custom theme creation
    createCustomTheme(name, colors) {
        // Validate color format
        if (!this.validateThemeColors(colors)) {
            throw new Error('Invalid theme colors format');
        }
        
        // Create CSS custom properties
        const cssVars = this.generateThemeCSS(colors);
        
        // Add to available themes
        this.themes[name] = {
            name: name,
            icon: '🎨',
            description: 'Custom theme',
            category: 'custom',
            colors: colors,
            css: cssVars
        };
        
        // Apply custom CSS
        this.injectCustomThemeCSS(name, cssVars);
        
        return true;
    }
    
    validateThemeColors(colors) {
        const requiredColors = [
            'primaryBg', 'secondaryBg', 'cardBg',
            'primaryColor', 'secondaryColor', 'accentColor',
            'textPrimary', 'textSecondary', 'borderColor'
        ];
        
        return requiredColors.every(color => colors[color]);
    }
    
    generateThemeCSS(colors) {
        return Object.entries(colors).map(([key, value]) => {
            const cssVar = key.replace(/([A-Z])/g, '-$1').toLowerCase();
            return `--${cssVar}: ${value};`;
        }).join('\n');
    }
    
    injectCustomThemeCSS(name, cssVars) {
        let style = document.getElementById(`theme-${name}`);
        if (!style) {
            style = document.createElement('style');
            style.id = `theme-${name}`;
            document.head.appendChild(style);
        }
        
        style.textContent = `
            [data-theme="${name}"] {
                ${cssVars}
            }
        `;
    }
    
    // Theme export/import
    exportTheme(themeName = this.currentTheme) {
        const theme = this.themes[themeName];
        if (!theme) return null;
        
        return {
            name: themeName,
            info: theme,
            css: this.extractThemeCSS(themeName),
            exportDate: new Date().toISOString()
        };
    }
    
    extractThemeCSS(themeName) {
        // Get computed CSS variables for the theme
        const tempElement = document.createElement('div');
        tempElement.setAttribute('data-theme', themeName);
        document.body.appendChild(tempElement);
        
        const computedStyle = getComputedStyle(tempElement);
        const cssVars = {};
        
        // Extract CSS custom properties
        for (let i = 0; i < computedStyle.length; i++) {
            const property = computedStyle[i];
            if (property.startsWith('--')) {
                cssVars[property] = computedStyle.getPropertyValue(property).trim();
            }
        }
        
        document.body.removeChild(tempElement);
        return cssVars;
    }
    
    importTheme(themeData) {
        try {
            const { name, info, css } = themeData;
            
            // Add to themes
            this.themes[name] = {
                ...info,
                category: 'imported'
            };
            
            // Inject CSS
            if (css) {
                const cssVars = Object.entries(css)
                    .map(([prop, value]) => `${prop}: ${value};`)
                    .join('\n');
                this.injectCustomThemeCSS(name, cssVars);
            }
            
            // Update theme selector
            this.updateThemeSelector();
            
            Utils.showToast(`🎨 Imported theme: ${info.name}`, 'success');
            return true;
        } catch (error) {
            console.error('Failed to import theme:', error);
            Utils.showToast('❌ Failed to import theme', 'error');
            return false;
        }
    }
    
    // Theme recommendations
    getRecommendedTheme() {
        const now = new Date();
        const hour = now.getHours();
        
        // Time-based recommendations
        if (hour >= 6 && hour < 12) {
            return 'light'; // Morning
        } else if (hour >= 12 && hour < 17) {
            return 'ocean'; // Afternoon
        } else if (hour >= 17 && hour < 20) {
            return 'sunset'; // Evening
        } else {
            return 'dark'; // Night
        }
    }
    
    // Theme statistics
    getThemeStats() {
        const stats = storage.get('theme_stats', {});
        const currentInfo = this.getThemeInfo();
        
        return {
            current: {
                name: this.currentTheme,
                info: currentInfo
            },
            usage: stats,
            available: Object.keys(this.themes).length,
            system: this.getSystemTheme(),
            autoEnabled: !!this.autoThemeInterval
        };
    }
    
    // Accessibility features
    enableHighContrast() {
        document.body.classList.add('high-contrast');
        Utils.showToast('🔍 High contrast mode enabled', 'info');
    }
    
    disableHighContrast() {
        document.body.classList.remove('high-contrast');
        Utils.showToast('🔍 High contrast mode disabled', 'info');
    }
    
    toggleHighContrast() {
        if (document.body.classList.contains('high-contrast')) {
            this.disableHighContrast();
        } else {
            this.enableHighContrast();
        }
    }
    
    // Reduce motion for accessibility
    enableReducedMotion() {
        document.body.classList.add('reduce-motion');
        Utils.showToast('🎭 Reduced motion enabled', 'info');
    }
    
    disableReducedMotion() {
        document.body.classList.remove('reduce-motion');
        Utils.showToast('🎭 Reduced motion disabled', 'info');
    }
    
    // Cleanup
    destroy() {
        this.stopAutoTheme();
        this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
    }
}

// Create global theme manager instance
const themeManager = new ThemeManager();

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeManager;
}