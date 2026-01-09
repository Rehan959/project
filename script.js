// Projectile Motion Simulation
class ProjectileSimulation {
    constructor() {
        this.canvas = document.getElementById('simulationCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Physics parameters
        this.angle = 45; // degrees
        this.velocity = 50; // m/s
        this.gravity = 9.8; // m/s^2
        this.projectileType = 'baseball.png';
        
        // Simulation state
        this.isLaunched = false;
        this.isPaused = false;
        this.projectile = {
            x: 50,
            y: this.canvas.height - 50,
            vx: 0,
            vy: 0,
            radius: 15
        };
        
        // Trajectory points
        this.trajectory = [];
        
        // Results
        this.range = 0;
        this.maxHeight = 0;
        this.flightTime = 0;
        this.maxRange = 0;
        
        // Assets
        this.projectileImages = {};
        
        this.init();
    }
    
    init() {
        this.loadAssets();
        this.setupEventListeners();
        this.calculateMaxRange();
        this.draw();
    }
    
    loadAssets() {
        const assets = ['baseball.png', 'football.png', 'tankshell.png', 'pumpkin.png'];
        
        assets.forEach(asset => {
            const img = new Image();
            img.src = `assets/${asset}`;
            img.onload = () => {
                this.projectileImages[asset] = img;
            };
        });
    }
    
    setupEventListeners() {
        // Angle slider
        const angleSlider = document.getElementById('angleSlider');
        const angleValue = document.getElementById('angleValue');
        angleSlider.addEventListener('input', (e) => {
            this.angle = parseInt(e.target.value);
            angleValue.textContent = this.angle;
            this.calculateMaxRange();
        });
        
        // Velocity slider
        const velocitySlider = document.getElementById('velocitySlider');
        const velocityValue = document.getElementById('velocityValue');
        velocitySlider.addEventListener('input', (e) => {
            this.velocity = parseInt(e.target.value);
            velocityValue.textContent = this.velocity;
            this.calculateMaxRange();
        });
        
        // Gravity slider
        const gravitySlider = document.getElementById('gravitySlider');
        const gravityValue = document.getElementById('gravityValue');
        gravitySlider.addEventListener('input', (e) => {
            this.gravity = parseFloat(e.target.value);
            gravityValue.textContent = this.gravity.toFixed(1);
            this.calculateMaxRange();
        });
        
        // Projectile selection
        const projectileSelect = document.getElementById('projectileSelect');
        projectileSelect.addEventListener('change', (e) => {
            this.projectileType = e.target.value;
        });
        
        // Launch button
        document.getElementById('launchBtn').addEventListener('click', () => {
            this.launchProjectile();
        });
        
        // Reset button
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetSimulation();
        });
        
        // Pause button
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.isPaused = !this.isPaused;
            document.getElementById('pauseBtn').textContent = this.isPaused ? 'Resume' : 'Pause';
        });
    }
    
    calculateMaxRange() {
        // Calculate theoretical maximum range: R = v² * sin(2θ) / g
        const angleRad = this.angle * Math.PI / 180;
        this.maxRange = (this.velocity * this.velocity * Math.sin(2 * angleRad)) / this.gravity;
        
        // Update max range display
        document.getElementById('maxRangeValue').textContent = this.maxRange.toFixed(2);
    }
    
    launchProjectile() {
        this.isLaunched = true;
        this.isPaused = false;
        document.getElementById('pauseBtn').textContent = 'Pause';
        
        // Reset trajectory
        this.trajectory = [];
        
        // Set initial velocity components
        const angleRad = this.angle * Math.PI / 180;
        this.projectile.vx = this.velocity * Math.cos(angleRad);
        this.projectile.vy = -this.velocity * Math.sin(angleRad); // Negative because y increases downward
        
        // Reset position
        this.projectile.x = 50;
        this.projectile.y = this.canvas.height - 50;
        
        // Reset results
        this.range = 0;
        this.maxHeight = 0;
        this.flightTime = 0;
        
        // Start animation loop
        this.animate();
    }
    
    resetSimulation() {
        this.isLaunched = false;
        this.isPaused = false;
        document.getElementById('pauseBtn').textContent = 'Pause';
        
        // Reset projectile position
        this.projectile.x = 50;
        this.projectile.y = this.canvas.height - 50;
        this.projectile.vx = 0;
        this.projectile.vy = 0;
        
        // Reset trajectory
        this.trajectory = [];
        
        // Reset results
        this.range = 0;
        this.maxHeight = 0;
        this.flightTime = 0;
        
        // Update displays
        document.getElementById('rangeValue').textContent = '0';
        document.getElementById('heightValue').textContent = '0';
        document.getElementById('timeValue').textContent = '0';
        document.getElementById('currentX').textContent = '0';
        document.getElementById('currentY').textContent = '0';
        document.getElementById('currentVx').textContent = '0';
        document.getElementById('currentVy').textContent = '0';
        
        this.draw();
    }
    
    animate() {
        if (!this.isLaunched || this.isPaused) return;
        
        // Calculate time step (in seconds)
        const timeStep = 0.05; // 50ms per frame
        
        // Update velocity (apply gravity)
        this.projectile.vy += this.gravity * timeStep;
        
        // Update position
        this.projectile.x += this.projectile.vx * timeStep * 10; // Scale factor for visualization
        this.projectile.y += this.projectile.vy * timeStep * 10; // Scale factor for visualization
        
        // Add current position to trajectory
        this.trajectory.push({
            x: this.projectile.x,
            y: this.projectile.y
        });
        
        // Calculate current results
        this.range = (this.projectile.x - 50) / 10; // Convert back from visual scale
        this.maxHeight = Math.max(this.maxHeight, (this.canvas.height - 50 - this.projectile.y) / 10);
        this.flightTime += timeStep;
        
        // Update displays
        document.getElementById('rangeValue').textContent = this.range.toFixed(2);
        document.getElementById('heightValue').textContent = this.maxHeight.toFixed(2);
        document.getElementById('timeValue').textContent = this.flightTime.toFixed(2);
        document.getElementById('currentX').textContent = ((this.projectile.x - 50) / 10).toFixed(2);
        document.getElementById('currentY').textContent = ((this.canvas.height - 50 - this.projectile.y) / 10).toFixed(2);
        document.getElementById('currentVx').textContent = this.projectile.vx.toFixed(2);
        document.getElementById('currentVy').textContent = (-this.projectile.vy).toFixed(2); // Negative because y increases downward
        
        // Check if projectile has hit the ground
        if (this.projectile.y >= this.canvas.height - 50) {
            this.projectile.y = this.canvas.height - 50;
            this.isLaunched = false;
        }
        
        // Continue animation if still in flight
        if (this.isLaunched) {
            requestAnimationFrame(() => this.animate());
        }
        
        this.draw();
    }
    
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw ground
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(0, this.canvas.height - 40, this.canvas.width, 40);
        
        // Draw trajectory
        if (this.trajectory.length > 1) {
            this.ctx.beginPath();
            this.ctx.moveTo(this.trajectory[0].x, this.trajectory[0].y);
            
            for (let i = 1; i < this.trajectory.length; i++) {
                this.ctx.lineTo(this.trajectory[i].x, this.trajectory[i].y);
            }
            
            this.ctx.strokeStyle = '#666';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }
        
        // Draw projectile
        if (this.projectileImages[this.projectileType]) {
            // Draw the projectile image
            this.ctx.drawImage(
                this.projectileImages[this.projectileType],
                this.projectile.x - 15,
                this.projectile.y - 15,
                30,
                30
            );
        } else {
            // Fallback to a circle if image not loaded
            this.ctx.beginPath();
            this.ctx.arc(this.projectile.x, this.projectile.y, 15, 0, Math.PI * 2);
            this.ctx.fillStyle = '#333';
            this.ctx.fill();
        }
        
        // Draw launch point
        this.ctx.beginPath();
        this.ctx.arc(50, this.canvas.height - 50, 5, 0, Math.PI * 2);
        this.ctx.fillStyle = '#888';
        this.ctx.fill();
        
        // Draw angle indicator
        if (!this.isLaunched) {
            const angleRad = this.angle * Math.PI / 180;
            const lineLength = 60;
            const endX = 50 + lineLength * Math.cos(angleRad);
            const endY = (this.canvas.height - 50) - lineLength * Math.sin(angleRad);
            
            this.ctx.beginPath();
            this.ctx.moveTo(50, this.canvas.height - 50);
            this.ctx.lineTo(endX, endY);
            this.ctx.strokeStyle = '#666';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
            
            // Draw angle arc
            this.ctx.beginPath();
            this.ctx.arc(50, this.canvas.height - 50, 30, -angleRad, 0);
            this.ctx.strokeStyle = '#888';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
            
            // Draw angle text
            this.ctx.fillStyle = '#333';
            this.ctx.font = '12px Arial';
            this.ctx.fillText(`${this.angle}°`, 65, this.canvas.height - 70);
        }
    }
}

// Initialize the simulation when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ProjectileSimulation();
});