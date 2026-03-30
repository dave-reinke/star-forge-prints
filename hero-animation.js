// ===== Animated Hero Background =====
(function () {
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas.getContext('2d');
  let w, h;
  let stars = [];
  let particles = [];
  let shootingStars = [];
  let blobs = [];
  let mouse = { x: -1000, y: -1000 };
  let time = 0;

  function resize() {
    const hero = canvas.parentElement;
    w = canvas.width = hero.offsetWidth;
    h = canvas.height = hero.offsetHeight;
  }

  // Floating color blobs
  function initBlobs() {
    blobs = [
      { x: w * 0.75, y: h * 0.25, r: 280, color: [192, 132, 252], vx: 0.4, vy: 0.25 },
      { x: w * 0.15, y: h * 0.7, r: 220, color: [245, 158, 11], vx: -0.3, vy: 0.35 },
      { x: w * 0.5, y: h * 0.5, r: 200, color: [96, 165, 250], vx: 0.2, vy: -0.3 },
      { x: w * 0.85, y: h * 0.75, r: 160, color: [244, 114, 182], vx: -0.25, vy: -0.2 },
    ];
  }

  // Background stars (static twinkling)
  function initStars() {
    stars = [];
    const count = Math.floor((w * h) / 1500);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 1.8 + 0.3,
        twinkleSpeed: Math.random() * 0.03 + 0.01,
        twinkleOffset: Math.random() * Math.PI * 2,
        brightness: Math.random() * 0.6 + 0.2,
        // Give some stars color
        color: Math.random() > 0.7
          ? [192, 132, 252]
          : Math.random() > 0.5
            ? [96, 165, 250]
            : [255, 255, 255],
      });
    }
  }

  // Moving particles (interactive)
  function initParticles() {
    particles = [];
    const count = Math.floor((w * h) / 5000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 2.5 + 0.8,
        speedX: (Math.random() - 0.5) * 0.6,
        speedY: (Math.random() - 0.5) * 0.6,
        opacity: Math.random() * 0.6 + 0.2,
        pulse: Math.random() * Math.PI * 2,
      });
    }
  }

  // Shooting stars
  function spawnShootingStar() {
    shootingStars.push({
      x: Math.random() * w * 0.8,
      y: Math.random() * h * 0.4,
      length: Math.random() * 80 + 40,
      speed: Math.random() * 6 + 4,
      angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
      opacity: 1,
      life: 1,
    });
  }

  function drawBlobs() {
    blobs.forEach(blob => {
      blob.x += blob.vx + Math.sin(time * 0.004 + blob.r) * 0.5;
      blob.y += blob.vy + Math.cos(time * 0.003 + blob.r) * 0.5;

      if (blob.x < -blob.r) blob.x = w + blob.r;
      if (blob.x > w + blob.r) blob.x = -blob.r;
      if (blob.y < -blob.r) blob.y = h + blob.r;
      if (blob.y > h + blob.r) blob.y = -blob.r;

      const pulseFactor = 1 + Math.sin(time * 0.003 + blob.r) * 0.15;
      const r = blob.r * pulseFactor;

      const gradient = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, r);
      const [cr, cg, cb] = blob.color;
      gradient.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 0.25)`);
      gradient.addColorStop(0.4, `rgba(${cr}, ${cg}, ${cb}, 0.1)`);
      gradient.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(blob.x, blob.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawStars() {
    stars.forEach(s => {
      const twinkle = Math.sin(time * s.twinkleSpeed + s.twinkleOffset);
      const alpha = s.brightness * (0.4 + twinkle * 0.6);
      if (alpha <= 0) return;

      const [r, g, b] = s.color;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();

      // Add glow to brighter stars
      if (s.size > 1.2 && alpha > 0.5) {
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.15})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function drawParticles() {
    particles.forEach(p => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.pulse += 0.025;

      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      // Mouse interaction — push particles away
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150) {
        const force = (150 - dist) / 150;
        p.x += dx * force * 0.03;
        p.y += dy * force * 0.03;
      }

      const alpha = p.opacity * (0.5 + Math.sin(p.pulse) * 0.5);
      ctx.fillStyle = `rgba(192, 132, 252, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw connections between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const alpha = (1 - dist / 120) * 0.15;
          ctx.strokeStyle = `rgba(192, 132, 252, ${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Connect particles near mouse
    if (mouse.x > 0) {
      particles.forEach(p => {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180) {
          const alpha = (1 - dist / 180) * 0.25;
          ctx.strokeStyle = `rgba(192, 132, 252, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      });
    }
  }

  function drawShootingStars() {
    // Randomly spawn
    if (Math.random() < 0.012) spawnShootingStar();

    shootingStars = shootingStars.filter(s => s.life > 0);

    shootingStars.forEach(s => {
      s.x += Math.cos(s.angle) * s.speed;
      s.y += Math.sin(s.angle) * s.speed;
      s.life -= 0.015;
      s.opacity = s.life;

      const tailX = s.x - Math.cos(s.angle) * s.length;
      const tailY = s.y - Math.sin(s.angle) * s.length;

      const gradient = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
      gradient.addColorStop(0, `rgba(255, 255, 255, 0)`);
      gradient.addColorStop(0.7, `rgba(192, 132, 252, ${s.opacity * 0.5})`);
      gradient.addColorStop(1, `rgba(255, 255, 255, ${s.opacity})`);

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      // Bright head
      ctx.fillStyle = `rgba(255, 255, 255, ${s.opacity})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawGrid() {
    const spacing = 60;
    ctx.strokeStyle = `rgba(255, 255, 255, 0.03)`;
    ctx.lineWidth = 0.5;

    const offsetX = (time * 0.15) % spacing;
    const offsetY = (time * 0.1) % spacing;

    for (let x = -spacing + offsetX; x < w + spacing; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = -spacing + offsetY; y < h + spacing; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  function animate() {
    time++;
    ctx.clearRect(0, 0, w, h);

    drawGrid();
    drawBlobs();
    drawStars();
    drawParticles();
    drawShootingStars();

    requestAnimationFrame(animate);
  }

  // Mouse tracking
  canvas.parentElement.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.parentElement.addEventListener('mouseleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  window.addEventListener('resize', () => {
    resize();
    initBlobs();
    initStars();
    initParticles();
  });

  resize();
  initBlobs();
  initStars();
  initParticles();
  animate();
})();
