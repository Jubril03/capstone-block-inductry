import { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function solveTwoBone(
  root: Point,
  target: Point,
  len1: number,
  len2: number,
  bendSign: 1 | -1
): Point {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const dist = Math.max(0.001, Math.min(len1 + len2 - 0.5, Math.hypot(dx, dy)));
  const rawCos = Math.max(
    -1,
    Math.min(1, (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist))
  );
  const baseAngle = Math.atan2(dy, dx);
  const offset = Math.acos(rawCos) * bendSign;
  return {
    x: root.x + Math.cos(baseAngle + offset) * len1,
    y: root.y + Math.sin(baseAngle + offset) * len1,
  };
}

interface StickmanPose {
  hipX: number;
  hipY: number;
  lean: number;
  walkPhase: number;
  stride: number;
  leftHand: Point;
  rightHand: Point;
  facing: 1 | -1;
  hatColor?: string;
}

function drawStickman(ctx: CanvasRenderingContext2D, pose: StickmanPose, ink: string) {
  const { hipX, hipY, lean, walkPhase, stride, leftHand, rightHand, facing, hatColor } = pose;
  const torsoLen = 28;
  const thighLen = 15;
  const shinLen = 15;
  const upperArm = 13;
  const foreArm = 13;

  const shoulder: Point = {
    x: hipX + Math.sin(lean) * torsoLen,
    y: hipY - Math.cos(lean) * torsoLen,
  };
  const headCenter: Point = {
    x: shoulder.x + Math.sin(lean * 0.7) * 10,
    y: shoulder.y - Math.cos(lean * 0.7) * 10,
  };

  const groundY = hipY + 28;

  const strideLen = 14 * stride;
  const liftL = Math.max(0, Math.sin(walkPhase)) * 7 * stride;
  const liftR = Math.max(0, Math.sin(walkPhase + Math.PI)) * 7 * stride;

  const footL: Point = {
    x: hipX + Math.cos(walkPhase) * strideLen - 3 * (1 - stride),
    y: groundY - liftL,
  };
  const footR: Point = {
    x: hipX + Math.cos(walkPhase + Math.PI) * strideLen + 3 * (1 - stride),
    y: groundY - liftR,
  };

  const kneeL = solveTwoBone({ x: hipX, y: hipY }, footL, thighLen, shinLen, facing === 1 ? -1 : 1);
  const kneeR = solveTwoBone({ x: hipX, y: hipY }, footR, thighLen, shinLen, facing === 1 ? -1 : 1);

  const elbowL = solveTwoBone(shoulder, leftHand, upperArm, foreArm, facing === 1 ? 1 : -1);
  const elbowR = solveTwoBone(shoulder, rightHand, upperArm, foreArm, facing === 1 ? 1 : -1);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Ground shadow
  ctx.fillStyle = 'rgba(10, 28, 46, 0.14)';
  ctx.beginPath();
  ctx.ellipse(hipX, groundY + 1.5, 14, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back leg & arm
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeL.x, kneeL.y);
  ctx.lineTo(footL.x, footL.y);
  ctx.stroke();

  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(elbowL.x, elbowL.y);
  ctx.lineTo(leftHand.x, leftHand.y);
  ctx.stroke();

  // Torso & front leg & arm
  ctx.globalAlpha = 1;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(shoulder.x, shoulder.y);
  ctx.stroke();

  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeR.x, kneeR.y);
  ctx.lineTo(footR.x, footR.y);
  ctx.stroke();

  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(elbowR.x, elbowR.y);
  ctx.lineTo(rightHand.x, rightHand.y);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#F4F3EF';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.arc(headCenter.x, headCenter.y, 6.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hardhat
  ctx.fillStyle = hatColor ?? '#144B8A';
  ctx.beginPath();
  ctx.arc(headCenter.x, headCenter.y - 1.5, 7.2, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = hatColor ?? '#144B8A';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(headCenter.x - 8.5 * facing, headCenter.y - 1.5);
  ctx.lineTo(headCenter.x + 10.5 * facing, headCenter.y - 1.5);
  ctx.stroke();

  ctx.restore();
}

function drawBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  isCapstone: boolean
) {
  ctx.save();
  ctx.fillStyle = isCapstone ? '#144B8A' : '#E2DDD3';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 1.6;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  if (!isCapstone) {
    ctx.fillStyle = 'rgba(10, 28, 46, 0.16)';
    ctx.fillRect(x + w * 0.22, y + h * 0.28, w * 0.2, h * 0.44);
    ctx.fillRect(x + w * 0.58, y + h * 0.28, w * 0.2, h * 0.44);
  }
  ctx.restore();
}

function drawWellRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  angle: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  ctx.fillStyle = '#D9D3C7';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#144B8A';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#F4F3EF';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.56, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawWheelbarrow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  groundY: number,
  wheelAngle: number,
  blockCount: number
) {
  ctx.save();
  const wheelR = 9;
  const wheelCenter = { x: wx + 26, y: groundY - wheelR };

  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(wx - 4, groundY - 24);
  ctx.lineTo(wx + 28, groundY - 24);
  ctx.lineTo(wx + 22, groundY - 11);
  ctx.lineTo(wx, groundY - 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < blockCount; i++) {
    drawBlock(ctx, wx + 3, groundY - 32 - i * 9, 20, 9, i === 1);
  }

  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(wx - 18, groundY - 25);
  ctx.lineTo(wx + 26, groundY - 9);
  ctx.moveTo(wx - 2, groundY - 11);
  ctx.lineTo(wx - 5, groundY);
  ctx.stroke();

  ctx.translate(wheelCenter.x, wheelCenter.y);
  ctx.rotate(wheelAngle);
  ctx.fillStyle = '#F4F3EF';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-wheelR, 0);
  ctx.lineTo(wheelR, 0);
  ctx.moveTo(0, -wheelR);
  ctx.lineTo(0, wheelR);
  ctx.stroke();

  ctx.restore();
}

function drawTruck(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  wheelAngle: number,
  blocksLoaded: number,
  ringLoaded: boolean,
  bounceY: number
) {
  ctx.save();
  ctx.translate(x, groundY + bounceY);

  const bedY = -30;
  const bedLen = 122;

  ctx.fillStyle = 'rgba(10, 28, 46, 0.14)';
  ctx.beginPath();
  ctx.ellipse(90, -bounceY + 2, 92, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0A1C2E';
  ctx.fillRect(0, bedY + 5, 180, 7);

  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 1.9;
  ctx.fillRect(0, bedY, bedLen, 7);
  ctx.strokeRect(0, bedY, bedLen, 7);

  // Side rail board with CAPSTONE branding
  ctx.fillStyle = '#0A1C2E';
  ctx.fillRect(6, bedY + 1, bedLen - 14, 10);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 6.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CAPSTONE BLOCKS', 60, bedY + 6.5);

  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(bedLen - 5, bedY - 28, 5, 28);
  ctx.strokeRect(bedLen - 5, bedY - 28, 5, 28);

  for (let i = 0; i < blocksLoaded; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const bx = 10 + col * 24;
    const by = bedY - 11 - row * 11;
    drawBlock(ctx, bx, by, 22, 11, row === 1 && col === 1);
  }

  if (ringLoaded) {
    drawWellRing(ctx, 98, bedY - 19, 18, 0.25);
  }

  // Cab
  ctx.fillStyle = '#144B8A';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(126, bedY + 5);
  ctx.lineTo(126, bedY - 38);
  ctx.lineTo(160, bedY - 38);
  ctx.lineTo(178, bedY - 18);
  ctx.lineTo(180, bedY + 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Windshield
  ctx.fillStyle = '#EAF1F8';
  ctx.beginPath();
  ctx.moveTo(148, bedY - 34);
  ctx.lineTo(158, bedY - 34);
  ctx.lineTo(171, bedY - 19);
  ctx.lineTo(148, bedY - 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wheels
  [30, 94, 156].forEach((wx) => {
    ctx.save();
    ctx.translate(wx, -12 - bounceY * 0.6);
    ctx.rotate(wheelAngle);
    ctx.fillStyle = '#0A1C2E';
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#E5E1D8';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#0A1C2E';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 6);
    ctx.stroke();
    ctx.restore();
  });

  ctx.restore();
}

export function YardStickmenMotion({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const startTime = performance.now();
    const LOOP_SEC = 13;

    const renderFrame = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.floor(rect.width * dpr);
      const targetH = Math.floor(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Scale cleanly so workers and truck are bold and clear on both desktop and mobile
      const scale = Math.max(0.62, Math.min(rect.width / 880, rect.height / 180));
      const virtualW = rect.width / scale;
      const virtualH = rect.height / scale;
      ctx.scale(scale, scale);

      const groundY = virtualH - 22;
      const ink = '#0A1C2E';

      // Yard ground horizon
      ctx.strokeStyle = 'rgba(10, 28, 46, 0.25)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(virtualW, groundY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(10, 28, 46, 0.14)';
      ctx.lineWidth = 1.2;
      for (let gx = 30; gx < virtualW; gx += 52) {
        ctx.beginPath();
        ctx.moveTo(gx, groundY);
        ctx.lineTo(gx - 7, groundY + 7);
        ctx.stroke();
      }

      const cycleSec = prefersReduced ? 4.4 : ((now - startTime) / 1000) % LOOP_SEC;
      const u = cycleSec / LOOP_SEC;

      // Spread yard action across the full lower hero horizon
      const stackX = Math.max(24, virtualW * 0.08);
      const truckBaseX = Math.max(stackX + 420, virtualW - 230);

      // Curing block stack
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 2; col++) {
          drawBlock(ctx, stackX + col * 26, groundY - 12 - row * 12, 24, 11, row === 2 && col === 1);
        }
      }

      // Truck dispatch and arrival cycle
      let truckX = truckBaseX;
      let truckWheelAngle = 0;
      let truckBounce = 0;
      if (u > 0.78 && u <= 0.92) {
        const driveT = smoothstep(0.78, 0.92, u);
        truckX = lerp(truckBaseX, virtualW + 80, driveT);
        truckWheelAngle = (truckX - truckBaseX) / 12.5;
        truckBounce = Math.sin(driveT * Math.PI * 10) * 1.5;
      } else if (u > 0.92) {
        const pullInT = smoothstep(0.92, 1.0, u);
        truckX = lerp(truckBaseX - 190, truckBaseX, pullInT);
        truckWheelAngle = (truckX - truckBaseX) / 12.5;
        truckBounce = Math.sin(pullInT * Math.PI * 6) * 0.9;
      }

      let blocksOnTruck = 2;
      if (u >= 0.36 && u <= 0.88) blocksOnTruck = 4;
      if (u >= 0.62 && u <= 0.88) blocksOnTruck = 6;
      if (u > 0.88) blocksOnTruck = 0;
      const ringOnTruck = u >= 0.68 && u <= 0.88;

      if (u <= 0.76) {
        ctx.strokeStyle = 'rgba(10, 28, 46, 0.5)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(truckBaseX - 50, groundY);
        ctx.lineTo(truckBaseX + 2, groundY - 28);
        ctx.stroke();
      }

      drawTruck(ctx, truckX, groundY, truckWheelAngle, blocksOnTruck, ringOnTruck, truckBounce);

      // Exhaust puffs on departure
      if (u > 0.78 && u < 0.9) {
        for (let p = 0; p < 3; p++) {
          const puffAge = clamp01((u - 0.78) * 10 - p * 0.35);
          if (puffAge > 0 && puffAge < 1) {
            ctx.fillStyle = `rgba(70, 101, 132, ${(1 - puffAge) * 0.36})`;
            ctx.beginPath();
            ctx.arc(
              truckX - 8 - puffAge * 30,
              groundY - 20 - puffAge * 20,
              4 + puffAge * 8,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
      }

      // Worker 1: Lifting blocks from curing stack into wheelbarrow
      const pickT = (u * 2) % 1;
      const bendDown = Math.sin(clamp01(pickT * 2.2) * Math.PI);
      const liftToTray = smoothstep(0.45, 0.85, pickT);
      const masonX = stackX + 60;
      const masonHipY = groundY - 28 + bendDown * 6;
      const masonHandX = lerp(stackX + 36, stackX + 94, liftToTray);
      const masonHandY = groundY - 13 - Math.sin(liftToTray * Math.PI) * 22 + bendDown * 6;

      drawStickman(
        ctx,
        {
          hipX: masonX,
          hipY: masonHipY,
          lean: bendDown * 0.45 - 0.1 + liftToTray * 0.25,
          walkPhase: 0,
          stride: 0,
          leftHand: { x: masonHandX, y: masonHandY - 3 },
          rightHand: { x: masonHandX + 4, y: masonHandY },
          facing: liftToTray > 0.4 ? 1 : -1,
          hatColor: '#144B8A',
        },
        ink
      );

      if (pickT > 0.2 && pickT < 0.85) {
        drawBlock(ctx, masonHandX - 9, masonHandY - 10, 20, 10, false);
      }

      // Worker 2: Wheelbarrow pusher ferrying blocks across the yard
      const wbStart = stackX + 104;
      const wbEnd = truckBaseX - 72;
      let wbX = wbStart;
      let wbStride = 0;
      let wbPhase = 0;
      let wbFacing: 1 | -1 = 1;
      let wbBlocks = 2;

      if (u < 0.14) {
        wbX = wbStart;
        wbBlocks = u > 0.08 ? 2 : 1;
      } else if (u < 0.36) {
        const moveT = smoothstep(0.14, 0.36, u);
        wbX = lerp(wbStart, wbEnd, moveT);
        wbStride = 1;
        wbPhase = moveT * Math.PI * 7;
      } else if (u < 0.44) {
        wbX = wbEnd;
        wbBlocks = 0;
      } else if (u < 0.68) {
        const retT = smoothstep(0.44, 0.68, u);
        wbX = lerp(wbEnd, wbStart, retT);
        wbStride = 1;
        wbPhase = retT * Math.PI * 7;
        wbFacing = -1;
        wbBlocks = 0;
      } else {
        wbX = wbStart;
        wbBlocks = 1;
      }

      const wbWheelAngle = (wbX - wbStart) / 9;
      drawWheelbarrow(ctx, wbX, groundY, wbWheelAngle, wbBlocks);

      const pusherX = wbFacing === 1 ? wbX - 26 : wbX - 18;
      drawStickman(
        ctx,
        {
          hipX: pusherX,
          hipY: groundY - 28,
          lean: wbStride * 0.28 * wbFacing,
          walkPhase: wbPhase,
          stride: wbStride,
          leftHand: { x: wbX - 14, y: groundY - 24 },
          rightHand: { x: wbX - 12, y: groundY - 23 },
          facing: wbFacing,
          hatColor: '#0A1C2E',
        },
        ink
      );

      // Worker 3: Rolling a reinforced well ring up the truck ramp
      const ringStart = stackX + 185;
      const ringEnd = truckBaseX - 40;
      let ringX = ringStart;
      let ringY = groundY - 23;
      let ringAngle = 0;
      let rollerX = ringStart - 24;
      let rollerStride = 0;
      let rollerPhase = 0;
      let rollerFacing: 1 | -1 = 1;

      if (u >= 0.22 && u < 0.68) {
        const rollT = smoothstep(0.22, 0.66, u);
        ringX = lerp(ringStart, ringEnd, rollT);
        if (rollT > 0.78) {
          const rampT = smoothstep(0.78, 1.0, rollT);
          ringY = lerp(groundY - 23, groundY - 40, rampT);
        }
        ringAngle = (ringX - ringStart) / 23;
        rollerX = ringX - 26;
        rollerStride = 1;
        rollerPhase = rollT * Math.PI * 8;
      } else if (u >= 0.68 && u < 0.94) {
        const walkBackT = smoothstep(0.7, 0.92, u);
        rollerX = lerp(ringEnd - 26, ringStart - 24, walkBackT);
        rollerStride = walkBackT > 0 && walkBackT < 1 ? 1 : 0;
        rollerPhase = walkBackT * Math.PI * 7;
        rollerFacing = -1;
      }

      if (u < 0.68) {
        drawWellRing(ctx, ringX, ringY, 23, ringAngle);
      }

      const ringTouchY = u < 0.68 ? ringY - 9 : groundY - 30;
      const ringTouchX = u < 0.68 ? ringX - 14 : rollerX + 10 * rollerFacing;
      drawStickman(
        ctx,
        {
          hipX: rollerX,
          hipY: groundY - 28,
          lean: rollerStride * 0.22 * rollerFacing,
          walkPhase: rollerPhase,
          stride: rollerStride,
          leftHand: { x: ringTouchX, y: ringTouchY - 3 },
          rightHand: { x: ringTouchX + 2 * rollerFacing, y: ringTouchY + 2 },
          facing: rollerFacing,
          hatColor: '#144B8A',
        },
        ink
      );

      // Worker 4: Loader on truck bed stacking incoming load
      if (u <= 0.78) {
        const stackWave = Math.sin(u * Math.PI * 8);
        const loaderX = truckX + 48;
        const loaderHipY = groundY - 58;
        drawStickman(
          ctx,
          {
            hipX: loaderX,
            hipY: loaderHipY,
            lean: -0.18 + stackWave * 0.14,
            walkPhase: 0,
            stride: 0,
            leftHand: { x: loaderX - 13, y: loaderHipY - 12 + stackWave * 6 },
            rightHand: { x: loaderX + 13, y: loaderHipY - 10 - stackWave * 5 },
            facing: -1,
            hatColor: '#144B8A',
          },
          ink
        );
      }

      ctx.restore();

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
