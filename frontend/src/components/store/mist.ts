/** Soft spray on a canvas. It draws only while a puff is in the air, then stops completely. */
export function createMist(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let frame = 0;

  const puff = (tint: string) => {
    const s = document.createElement('canvas');
    s.width = s.height = 64;
    const c = s.getContext('2d')!;
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `${tint}4d`);
    g.addColorStop(0.45, `${tint}1f`);
    g.addColorStop(1, `${tint}00`);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    return s;
  };

  /** Sprays leftwards from (x, y). `reach` is roughly how far the cloud travels, in pixels. */
  const spray = (x: number, y: number, reach: number, tint: string) => {
    cancelAnimationFrame(frame);
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    const cloud = puff(tint);
    const drops = Array.from({ length: 84 }, (_, i) => {
      const angle = (Math.random() - 0.42) * 0.95;
      const fine = i % 2 === 0;
      return {
        born: Math.random() * 320, far: reach * (0.25 + Math.random() * 0.95), angle, fine,
        life: 900 + Math.random() * 700, size: fine ? 3 + Math.random() * 5 : reach * (0.16 + Math.random() * 0.3),
      };
    });
    const start = performance.now();
    const draw = (now: number) => {
      const t = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const d of drops) {
        const p = (t - d.born) / d.life;
        if (p >= 1) continue;
        alive = true;
        if (p < 0) continue;
        const out = 1 - (1 - p) ** 3;
        const size = d.fine ? d.size : d.size * (0.25 + out);
        const px = x - Math.cos(d.angle) * d.far * out;
        const py = y + Math.sin(d.angle) * d.far * out + p * p * reach * 0.12;
        ctx.globalAlpha = Math.min(1, p * 8) * (1 - p) ** 1.4;
        ctx.drawImage(cloud, px - size / 2, py - size / 2, size, size);
      }
      if (alive) frame = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    frame = requestAnimationFrame(draw);
  };

  return { spray, stop: () => cancelAnimationFrame(frame) };
}
