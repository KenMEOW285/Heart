"use client";

import { useEffect, useRef } from "react";

// Class for micro-particles with layering / Lớp hạt siêu mịn với phân tầng
class LayeredRubyParticle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  color: string;
  alpha: number;
  isForeground: boolean; // Phân tầng trước/sau chữ

  // Animation parameters
  angle: number;
  speed: number;
  distance: number;
  layerFactor: number;

  constructor(centerX: number, centerY: number, scale: number) {
    const t = Math.PI * 2 * Math.random();

    // Standard 2D heart equation + subtle randomization to remove the middle seam
    // Phương trình trái tim + căn chỉnh ngẫu nhiên để xóa đường rãnh giữa
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(15 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));

    // Add subtle coordinate jitter to prevent sharp procedural lines
    // Thêm một chút độ lệch để tránh tạo ra các đường nét quá cứng nhắc
    const jitter = (Math.random() - 0.5) * 0.4;


    const rand = Math.random();
    let distanceMultiplier = 1;
    let particleRole = "rim"; // rim, halo, core

    // BACK-TEXT ENVELOPMENT LOGIC
    if (rand < 0.2) {
      // 20% Inner Core (Mist behind text) / 20% Lõi trong (Sương sau chữ)
      distanceMultiplier = Math.random() * 0.75;
      particleRole = "core";
    } else if (rand < 0.3) {
      // 10% Faint outer halo / 10% Hào quang mờ
      distanceMultiplier = 1.15 + Math.random() * 0.25;
      particleRole = "halo";
    } else {
      // 70% Main distributed body / 70% Thân chính trải đều
      distanceMultiplier = 0.75 + Math.random() * 0.45;
      particleRole = "rim";
    }

    this.baseX = centerX + (hx * distanceMultiplier + jitter) * scale;
    this.baseY = centerY + (hy * distanceMultiplier + jitter) * scale;
    this.x = this.baseX;
    this.y = this.baseY;

    // Core particles are slightly smaller and always in background
    // Hạt lõi nhỏ hơn một chút và luôn ở phía sau
    if (particleRole === "core") {
      this.size = Math.random() * 0.8 + 0.4;
      this.isForeground = false;
      this.alpha = Math.random() * 0.15 + 0.05;
    } else {
      this.size = Math.random() * 1.5 + 0.8;
      this.isForeground = Math.random() > 0.45;
      this.alpha = Math.random() * 0.4 + 0.25;
    }

    // Image-matched magenta/pink palette
    const imageColors = ["#ff0066", "#ff3399", "#ff66b2", "#ff007f", "#e6005c", "#ff33cc"];
    this.color = imageColors[Math.floor(Math.random() * imageColors.length)];

    this.angle = Math.random() * Math.PI * 2;
    // FASTER MOTION: more dynamic movement / CHUYỂN ĐỘNG NHANH HƠN
    this.speed = Math.random() * 0.009 + 0.004;
    this.distance = Math.random() * 3 + 1;
    this.layerFactor = Math.random();
  }

  update() {
    this.angle += this.speed;
    const hoverX = Math.cos(this.angle) * this.distance;
    const hoverY = Math.sin(this.angle) * this.distance;

    // Active breathing / Nhịp thở năng động
    const breathe = Math.sin(Date.now() / 2000 + this.layerFactor * 25) * 1.2;

    // Noticeable shimmering jitter / Rung động lấp lánh rõ rệt
    const shimmer = Math.sin(Date.now() / 150 + this.layerFactor * 60) * 1.0;

    this.x = this.baseX + hoverX + shimmer;
    this.y = this.baseY + hoverY + breathe + (shimmer * 0.6);
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.globalAlpha = this.alpha;
    ctx.fill();
  }
}

class TrailSpark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;

  constructor(x: number, y: number, z: number, color: string) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.color = color;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = (Math.random() - 0.5) * 1.5;
    this.maxLife = Math.random() * 30 + 20;
    this.life = this.maxLife;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life--;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const ratio = this.life / this.maxLife;
    ctx.globalAlpha = ratio * 0.8;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, Math.random() * 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Tiny center of spark / Tâm nhỏ của tia sáng
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(this.x, this.y, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Class for special orbiting nuclei with trails / Lớp hạt nhân đặc biệt xoay quanh với đuôi sáng
class NucleusParticle {
  x: number = 0;
  y: number = 0;
  angle: number;
  orbitRadiusX: number;
  orbitRadiusY: number;
  speed: number;
  size: number;
  tiltAngle: number; // The tilt of the orbital plane / Độ nghiêng của mặt phẳng quỹ đạo
  color: string;
  z: number = 0; // Depth for 3D layering / Độ sâu để phân lớp 3D
  trail: { x: number; y: number; z: number }[] = [];
  trailLength: number = 80;
  phase: number = Math.random() * 1000;
  oscFreq: number = Math.random() * 0.02 + 0.01;
  oscAmp: number = Math.random() * 20 + 10;

  constructor(orbitRadiusX: number, orbitRadiusY: number, speed: number, tiltAngle: number, color: string) {
    this.angle = Math.random() * Math.PI * 2;
    this.orbitRadiusX = orbitRadiusX;
    this.orbitRadiusY = orbitRadiusY;
    this.tiltAngle = tiltAngle;
    this.speed = speed;
    this.size = 2.5 + Math.random() * 1.5;
    this.color = color;
  }

  update(cX: number, cY: number, sparks: TrailSpark[]) {
    this.phase += 1;
    const currentSpeed = this.speed * (1 + Math.sin(this.phase * 0.02) * 0.3);
    this.angle += currentSpeed;

    const wobble = Math.sin(this.phase * this.oscFreq) * this.oscAmp;
    const rx = this.orbitRadiusX + wobble;
    const ry = this.orbitRadiusY + wobble;
    
    // Create 3D-like circular motion / Tạo chuyển động tròn kiểu 3D
    const rawX = Math.cos(this.angle) * rx;
    const rawY = Math.sin(this.angle) * 0.2 * ry; // Flattened Y to simulate a tilted plane
    const rawZ = Math.sin(this.angle) * ry; // Depth Z

    const cosTilt = Math.cos(this.tiltAngle);
    const sinTilt = Math.sin(this.tiltAngle);

    this.x = cX + (rawX * cosTilt - rawY * sinTilt);
    this.y = cY + (rawX * sinTilt + rawY * cosTilt);
    this.z = rawZ;

    this.trail.unshift({ x: this.x, y: this.y, z: this.z });
    if (this.trail.length > this.trailLength) {
      this.trail.pop();
    }

    // Spawn sparks / Tạo các tia lửa nhỏ
    if (Math.random() < 0.4) {
      sparks.push(new TrailSpark(this.x, this.y, this.z, this.color));
    }
  }

  private drawHeartShape(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
    ctx.beginPath();
    const s = size * 0.8;
    ctx.moveTo(x, y + s / 4);
    ctx.bezierCurveTo(x, y, x - s / 2, y, x - s / 2, y + s / 4);
    ctx.bezierCurveTo(x - s / 2, y + s / 2, x, y + s * 0.75, x, y + s);
    ctx.bezierCurveTo(x, y + s * 0.75, x + s / 2, y + s / 2, x + s / 2, y + s / 4);
    ctx.bezierCurveTo(x + s / 2, y, x, y, x, y + s / 4);
    ctx.fill();
  }

  draw(ctx: CanvasRenderingContext2D) {
    const pulse = Math.sin(this.phase * 0.05) * 0.2 + 1;
    const shimmer = Math.sin(this.phase * 0.1) * 0.15 + 0.85;

    ctx.lineCap = "round";

    // PASS 1: Broad outer glow / LỚP 1: Hào quang rộng bên ngoài
    for (let i = 0; i < this.trail.length - 1; i++) {
        const p1 = this.trail[i];
        const p2 = this.trail[i + 1];
        const ratio = 1 - i / this.trailLength;
  
        ctx.beginPath();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.size * 5 * Math.pow(ratio, 2);
        ctx.globalAlpha = ratio * 0.15 * shimmer;
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
    }

    // PASS 2: Luminous center ribbon / LỚP 2: Dải ruy băng sáng ở giữa
    for (let i = 0; i < this.trail.length - 1; i++) {
      const p1 = this.trail[i];
      const p2 = this.trail[i + 1];
      const ratio = 1 - i / this.trailLength;

      ctx.beginPath();
      // Use near-white for the extremely bright core / Dùng màu gần trắng cho lõi cực sáng
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = this.size * 1.5 * Math.pow(ratio, 1.2);
      ctx.globalAlpha = ratio * 0.7 * shimmer;
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      
      // Secondary colorful core / Lớp lõi màu phụ
      ctx.beginPath();
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.size * 2.5 * Math.pow(ratio, 1.3);
      ctx.globalAlpha = ratio * 0.4 * shimmer;
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // Draw Heart-Shaped Head layers / Vẽ các lớp nhân hình TRÁI TIM
    // 1. Outer glow heart / 1. Trái tim hào quang rộng
    ctx.globalAlpha = 0.3 * shimmer;
    ctx.fillStyle = this.color;
    this.drawHeartShape(ctx, this.x, this.y, this.size * 5 * pulse);

    // 2. Middle intense heart / 2. Trái tim hào quang trung tâm
    ctx.globalAlpha = 0.5 * shimmer;
    ctx.fillStyle = this.color;
    this.drawHeartShape(ctx, this.x, this.y, this.size * 3 * pulse);

    // 3. Bright core heart / 3. Nhân trái tim sáng trắng
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff";
    ctx.fill();
  }
}

export default function GlowingHeartCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let particles: LayeredRubyParticle[] = [];
    let nuclei: NucleusParticle[] = [];
    let sparks: TrailSpark[] = [];
    const numParticles = matchMedia("(max-width: 600px)").matches ? 12000 : 35000;

    const initParticles = () => {
      particles = [];
      nuclei = [];
      sparks = []; // Clear sparks on re-initialization
      const scale = Math.min(canvas.width, canvas.height) / 48;
      const cX = canvas.width / 2;
      const cY = canvas.height / 2 - 40;

      for (let i = 0; i < numParticles; i++) {
        particles.push(new LayeredRubyParticle(cX, cY, scale));
      }

      const heartColor = "#ff0066";
      nuclei.push(new NucleusParticle(scale * 28, scale * 18, 0.05, Math.PI * 0.15, heartColor));
      nuclei.push(new NucleusParticle(scale * 34, scale * 22, -0.045, Math.PI * 0.75, heartColor));
      nuclei.push(new NucleusParticle(scale * 31, scale * 20, 0.04, Math.PI * 1.35, heartColor));
      nuclei.push(new NucleusParticle(scale * 30, scale * 25, 0.035, Math.PI * 0.45, heartColor));
      nuclei.push(new NucleusParticle(scale * 36, scale * 15, -0.042, Math.PI * 1.85, heartColor));
    };

    initParticles();

    let animationFrameId: number;

    const draw = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.globalCompositeOperation = "source-over";
      const cX = canvas.width / 2;
      const cY = canvas.height / 2 - 40;

      // Update and filter life for sparks / Cập nhật và lọc tia lửa
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.update();
        if (s.life <= 0) sparks.splice(i, 1);
      }

      // Update all nuclei / Cập nhật tất cả hạt nhân
      nuclei.forEach(n => n.update(cX, cY, sparks));

      // 1. Draw BACK nuclei and sparks (z < 0) / LỚP 1: Tia lửa và hạt nhân PHÍA SAU
      sparks.forEach(s => { if (s.z < 0) s.draw(ctx); });
      nuclei.forEach(n => { if (n.z < 0) n.draw(ctx); });

      // 2. Draw background heart particles / Vẽ hạt trái tim lớp sau
      for (let i = 0; i < numParticles; i++) {
        const p = particles[i];
        p.update();
        if (!p.isForeground) p.draw(ctx);
      }

      // 3. Draw "I LOVE YOU" text / Vẽ chữ ở giữa
      const baseScale = Math.min(canvas.width, canvas.height) / 45;
      const fontSize = baseScale * 3.2;
      ctx.font = `italic bold ${fontSize}px "Dancing Script", "Pacifico", "Brush Script MT", cursive, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255, 102, 196, 0.95)";
      ctx.globalAlpha = 1;
      ctx.fillText("I LOVE YOU", cX, cY);

      // 4. Draw foreground heart particles / Vẽ hạt trái tim lớp trước
      for (let i = 0; i < numParticles; i++) {
        const p = particles[i];
        if (p.isForeground) p.draw(ctx);
      }

      // 5. Draw FRONT nuclei and sparks (z >= 0) / LỚP 5: Tia lửa và hạt nhân PHÍA TRƯỚC
      sparks.forEach(s => { if (s.z >= 0) s.draw(ctx); });
      nuclei.forEach(n => { if (n.z >= 0) n.draw(ctx); });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full z-10 pointer-events-none"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
