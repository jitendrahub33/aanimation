const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let width, height;

const mouse = {
  x: null,
  y: null,
  radius: 120
};

// Handle window resizing
function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Particle Class
class Particle {
  constructor(x, y, isBurst = false) {
    this.x = x || Math.random() * width;
    this.y = y || Math.random() * height;
    this.isBurst = isBurst;

    if (isBurst) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.size = Math.random() * 4 + 2;
      this.alpha = 1;
      this.decay = Math.random() * 0.02 + 0.01;
    } else {
      this.vx = (Math.random() - 0.5) * 1.5;
      this.vy = (Math.random() - 0.5) * 1.5;
      this.size = Math.random() * 2.5 + 1;
    }

    this.hue = Math.random() * 60 + 200; // Blue to purple tones
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.isBurst) {
      this.alpha -= this.decay;
      this.size *= 0.98;
      return;
    }

    // Boundary wrapping
    if (this.x < 0) this.x = width;
    if (this.x > width) this.x = 0;
    if (this.y < 0) this.y = height;
    if (this.y > height) this.y = 0;

    // Mouse repulsion
    if (mouse.x !== null && mouse.y !== null) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius;
        const angle = Math.atan2(dy, dx);
        this.x -= Math.cos(angle) * force * 5;
        this.y -= Math.sin(angle) * force * 5;
      }
    }
  }

  draw() {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);

    if (this.isBurst) {
      ctx.fillStyle = `hsla(${this.hue}, 90%, 65%, ${Math.max(0, this.alpha)})`;
    } else {
      ctx.fillStyle = `hsl(${this.hue}, 80%, 70%)`;
    }

    ctx.shadowBlur = 10;
    ctx.shadowColor = `hsl(${this.hue}, 80%, 60%)`;
    ctx.fill();
    ctx.restore();
  }
}

// Connect nearby background particles with lines
function connectParticles() {
  const maxDistance = 110;
  for (let i = 0; i < particles.length; i++) {
    if (particles[i].isBurst) continue;
    for (let j = i + 1; j < particles.length; j++) {
      if (particles[j].isBurst) continue;

      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.hypot(dx, dy);

      if (dist < maxDistance) {
        const opacity = 1 - dist / maxDistance;
        ctx.strokeStyle = `rgba(129, 140, 248, ${opacity * 0.25})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }
}

// Initialize base particles
function init() {
  particles = [];
  const count = Math.floor((width * height) / 10000);
  for (let i = 0; i < count; i++) {
    particles.push(new Particle());
  }
}

// Main animation loop
function animate() {
  ctx.clearRect(0, 0, width, height);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.update();
    p.draw();

    // Remove expired burst particles
    if (p.isBurst && p.alpha <= 0) {
      particles.splice(i, 1);
    }
  }

  connectParticles();
  requestAnimationFrame(animate);
}

// Event Listeners
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

window.addEventListener('mouseleave', () => {
  mouse.x = null;
  mouse.y = null;
});

window.addEventListener('click', (e) => {
  const burstCount = 25;
  for (let i = 0; i < burstCount; i++) {
    particles.push(new Particle(e.clientX, e.clientY, true));
  }
});

init();
animate();