import { useEffect, useRef, useState } from "react";

type Particle = {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  ambient: boolean;
};

type ParticleTextProps = {
  text: string;
};

export function ParticleText({ text }: ParticleTextProps) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showCanvas, setShowCanvas] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const interactionSurface = container?.parentElement;
    if (!container || !canvas || !context || !interactionSurface) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, active: false };
    let particles: Particle[] = [];
    let frame = 0;
    let visible = false;
    let destroyed = false;
    let width = 0;
    let height = 0;

    const color = () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--foreground")
        .trim() || "#fff";
    let ink = color();

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = ink;
      context.globalAlpha = 0.9;
      for (const particle of particles) {
        if (particle.ambient) break;
        context.fillRect(particle.x, particle.y, 1.1, 1.1);
      }
      context.globalAlpha = 0.55;
      for (let index = particles.length - 1; index >= 0; index--) {
        const particle = particles[index];
        if (!particle.ambient) break;
        context.fillRect(particle.x, particle.y, 1.1, 1.1);
      }
      context.globalAlpha = 1;
    };

    const animate = (timestamp: number) => {
      frame = 0;
      if (!visible || document.hidden || reducedMotion.matches) return;
      const time = timestamp / 1000;

      for (const particle of particles) {
        const drift = particle.ambient ? 4.5 : 1.6;
        const wave = Math.sin(time * particle.speed + particle.phase);
        const targetX = particle.homeX + wave * drift;
        const targetY = particle.homeY + wave * drift * 0.65;

        if (pointer.active) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distanceSquared = dx * dx + dy * dy;
          const radius = 55;
          if (distanceSquared > 0 && distanceSquared < radius * radius) {
            const distance = Math.sqrt(distanceSquared);
            const force = (1 - distance / radius) * 6;
            particle.vx += (dx / distance) * force;
            particle.vy += (dy / distance) * force;
          }
        }

        particle.vx = (particle.vx + (targetX - particle.x) * 0.065) * 0.82;
        particle.vy = (particle.vy + (targetY - particle.y) * 0.065) * 0.82;
        particle.x += particle.vx;
        particle.y += particle.vy;
      }

      draw();
      frame = requestAnimationFrame(animate);
    };

    const wake = () => {
      if (visible && !document.hidden && !reducedMotion.matches && !frame) {
        frame = requestAnimationFrame(animate);
      }
    };

    const rebuild = () => {
      if (destroyed) return;
      if (reducedMotion.matches) {
        setShowCanvas(false);
        return;
      }
      if (!visible || document.hidden) return;

      const bounds = container.getBoundingClientRect();
      width = Math.round(bounds.width);
      height = Math.round(bounds.height);
      if (!width || !height) return;

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const textCanvas = document.createElement("canvas");
      textCanvas.width = width;
      textCanvas.height = height;
      const textContext = textCanvas.getContext("2d", { willReadFrequently: true });
      if (!textContext) return;

      const bottomSpace = Number.parseFloat(getComputedStyle(interactionSurface).paddingBottom) || 0;
      const fontFamily = getComputedStyle(container).fontFamily;
      let fontSize = Math.min(360, width * 0.32);
      textContext.textAlign = "center";
      textContext.textBaseline = "middle";
      do {
        textContext.font = `900 ${fontSize}px ${fontFamily}`;
        if (textContext.measureText(text).width <= width * 1.05) break;
        fontSize -= 2;
      } while (fontSize > 20);

      // Keep roughly three quarters of the word above the bottom edge.
      const textY = height - fontSize * 0.22;
      textContext.fillText(text, width / 2, textY);
      const pixels = textContext.getImageData(0, 0, width, height).data;
      particles = [];
      const edgePoints: Array<{ x: number; y: number }> = [];
      for (let y = 0; y < height; y += 2) {
        for (let x = 0; x < width; x += 2) {
          if (pixels[(y * width + x) * 4 + 3] < 60) continue;
          if (x > 8 && x < width - 8 && y > 8 && y < height - 12) {
            const left = pixels[(y * width + x - 6) * 4 + 3];
            const right = pixels[(y * width + x + 6) * 4 + 3];
            const above = pixels[((y - 6) * width + x) * 4 + 3];
            const below = pixels[((y + 6) * width + x) * 4 + 3];
            if (Math.min(left, right, above, below) < 60) edgePoints.push({ x, y });
          }
          const jitterX = (Math.random() - 0.5) * 2.4;
          const jitterY = (Math.random() - 0.5) * 2.4;
          particles.push({
            homeX: x + jitterX,
            homeY: y + jitterY,
            x: x + jitterX,
            y: y + jitterY,
            vx: 0,
            vy: 0,
            phase: Math.random() * Math.PI * 2,
            speed: 1.5 + Math.random() * 1.8,
            ambient: false,
          });
        }
      }

      const particleLimit = Math.min(12000, Math.max(4500, Math.round(width * 12)));
      if (particles.length > particleLimit) {
        const dense = particles;
        particles = Array.from({ length: particleLimit }, (_, index) =>
          dense[Math.floor((index * dense.length) / particleLimit)],
        );
      }

      // Let a few dots escape the silhouette, especially around curved edges.
      for (let index = 0; index < 2200 && edgePoints.length; index++) {
        const edge = edgePoints[Math.floor(Math.random() * edgePoints.length)];
        const angle = Math.random() * Math.PI * 2;
        const distance = 3 + Math.random() * 11;
        const x = edge.x + Math.cos(angle) * distance;
        const y = edge.y + Math.sin(angle) * distance;
        if (x < 0 || x >= width || y < 0 || y >= height) continue;
        if (pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] >= 60) continue;
        particles.push({
          homeX: x,
          homeY: y,
          x,
          y,
          vx: 0,
          vy: 0,
          phase: Math.random() * Math.PI * 2,
          speed: 1.5 + Math.random() * 1.8,
          ambient: false,
        });
      }

      const ambientCount = Math.min(450, Math.floor(width / 3));
      for (let index = 0; index < ambientCount; index++) {
        const x = Math.random() * width;
        const y =
          index < ambientCount * 0.15
            ? Math.random() * height
            : Math.max(0, textY - 230) +
              Math.random() * Math.min(height, 230 + bottomSpace);
        particles.push({
          homeX: x,
          homeY: y,
          x,
          y,
          vx: 0,
          vy: 0,
          phase: Math.random() * Math.PI * 2,
          speed: 0.9 + Math.random() * 1.5,
          ambient: true,
        });
      }

      cancelAnimationFrame(frame);
      frame = 0;
      draw();
      setShowCanvas(particles.length > ambientCount);
      wake();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!visible || document.hidden) return;
      const bounds = container.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      ) {
        pointer.active = false;
        return;
      }
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
      pointer.active = true;
      wake();
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        if (particles.length) wake();
        else rebuild();
      }
    };
    const onMotionChange = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (reducedMotion.matches) {
        setShowCanvas(false);
      } else {
        rebuild();
      }
    };

    const resizeObserver = new ResizeObserver(rebuild);
    resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        cancelAnimationFrame(frame);
        frame = 0;
        pointer.active = false;
      } else {
        rebuild();
      }
    });
    intersectionObserver.observe(container);
    const themeObserver = new MutationObserver(() => {
      ink = color();
      if (visible) draw();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    window.addEventListener("pointermove", onPointerMove, { capture: true, passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("pointerup", onPointerLeave);
    window.addEventListener("pointercancel", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.addEventListener("change", onMotionChange);
    rebuild();
    if (document.fonts.status !== "loaded") document.fonts.ready.then(rebuild);

    return () => {
      destroyed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove, true);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerup", onPointerLeave);
      window.removeEventListener("pointercancel", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, [text]);

  return (
    <section
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(380px,50vw,560px)] overflow-hidden font-['Inter',sans-serif] text-foreground"
    >
      <p
        className={
          showCanvas
            ? "sr-only"
            : "absolute -bottom-8 inset-x-0 whitespace-nowrap px-4 text-center text-[clamp(3rem,16vw,12rem)] font-black tracking-tight md:-bottom-12"
        }
      >
        {text}
      </p>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={showCanvas ? "absolute inset-0 h-full w-full" : "hidden"}
      />
    </section>
  );
}
