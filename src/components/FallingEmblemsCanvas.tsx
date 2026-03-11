"use client";

import { useEffect, useRef } from "react";

// Class for falling stars and faint hearts / Lớp cho ngôi sao và trái tim mờ rơi xuống
class FallingEmblem {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  type: "star" | "heart" | "snowflake";
  angle: number;
  canvasWidth: number;
  canvasHeight: number;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.x = Math.random() * canvasWidth;
    this.y = Math.random() * canvasHeight;
    this.size = Math.random() * 12 + 5;
    this.speedY = Math.random() * 1.5 + 0.5; // Gentle fall / Rơi nhẹ nhàng
    this.speedX = (Math.random() - 0.5) * 0.3; // Slight drift / Trôi nhẹ
    this.opacity = Math.random() * 0.3 + 0.1; // Very faint / Rất mờ

    // Distribute types / Phân loại đa dạng
    const rand = Math.random();
    if (rand < 0.33) this.type = "heart";
    else if (rand < 0.66) this.type = "star";
    else this.type = "snowflake";

    this.angle = Math.random() * Math.PI * 2;
  }

  update() {
    this.y += this.speedY;
    this.x += this.speedX + Math.sin(this.y / 50) * 0.2; // Sway / Lắc nhẹ

    if (this.y > this.canvasHeight + this.size) {
      this.y = -this.size;
      this.x = Math.random() * this.canvasWidth;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle + (this.y / 100)); // Subtle rotation / Xoay nhẹ

    if (this.type === "star") {
      this.drawStar(ctx, this.size / 2);
    } else if (this.type === "heart") {
      this.drawHeart(ctx, this.size / 2);
    } else {
      this.drawSnowflake(ctx, this.size / 2);
    }

    ctx.restore();
  }

  drawStar(ctx: CanvasRenderingContext2D, r: number) {
    ctx.beginPath();
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(
        Math.cos(((18 + i * 72) / 180) * Math.PI) * r,
        -Math.sin(((18 + i * 72) / 180) * Math.PI) * r
      );
      ctx.lineTo(
        Math.cos(((54 + i * 72) / 180) * Math.PI) * (r * 0.4),
        -Math.sin(((54 + i * 72) / 180) * Math.PI) * (r * 0.4)
      );
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#fff";
    ctx.fill();
  }

  drawHeart(ctx: CanvasRenderingContext2D, size: number) {
    ctx.beginPath();
    ctx.fillStyle = "#ff69b4"; // Soft pink / Hồng nhạt
    const x = 0;
    const y = 0;
    ctx.moveTo(x, y + size / 4);
    ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + size / 4);
    ctx.bezierCurveTo(x - size / 2, y + size / 2, x, y + size * 0.75, x, y + size);
    ctx.bezierCurveTo(x, y + size * 0.75, x + size / 2, y + size / 2, x + size / 2, y + size / 4);
    ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + size / 4);
    ctx.fill();
    ctx.shadowBlur = 8;
    ctx.shadowColor = "#ffb6c1";
    ctx.fill();
  }

  drawSnowflake(ctx: CanvasRenderingContext2D, r: number) {
    ctx.beginPath();
    ctx.strokeStyle = "#ffb6c1"; // Pink border / Viền hồng
    ctx.lineWidth = 1.5;

    // 6 branches / 6 cánh tuyết
    for (let i = 0; i < 6; i++) {
      ctx.moveTo(0, 0);
      const angle = (i * 60 * Math.PI) / 180;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      ctx.lineTo(x, y);

      // Small secondary branches / Các nhánh phụ nhỏ
      const x2 = Math.cos(angle) * (r * 0.6);
      const y2 = Math.sin(angle) * (r * 0.6);

      const angleLeft = angle - (Math.PI / 4);
      const angleRight = angle + (Math.PI / 4);

      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 + Math.cos(angleLeft) * (r * 0.3), y2 + Math.sin(angleLeft) * (r * 0.3));
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 + Math.cos(angleRight) * (r * 0.3), y2 + Math.sin(angleRight) * (r * 0.3));
    }
    ctx.stroke();

    ctx.fillStyle = "#fff"; // White center / Tâm trắng
    ctx.beginPath();
    ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export default function FallingEmblemsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const emblems: FallingEmblem[] = [];
    const numEmblems = matchMedia("(max-width: 600px)").matches ? 80 : 180;

    for (let i = 0; i < numEmblems; i++) {
      emblems.push(new FallingEmblem(canvas.width, canvas.height));
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear fully for clean look

      emblems.forEach((emblem) => {
        emblem.update();
        emblem.draw(ctx);
      });

      requestAnimationFrame(animate);
    };

    const animId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none"
    />
  );
}
