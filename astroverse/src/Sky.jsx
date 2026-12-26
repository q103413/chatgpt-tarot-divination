import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Pause, Play, RotateCcw } from "lucide-react";

const { sin, cos, PI, exp, floor, abs, sqrt } = Math,
  T = PI * 2;
function rng(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const random = rng(722),
  values = Array.from({ length: 16384 }, random);
function noise(x, y) {
  const a = floor(x),
    b = floor(y),
    u = x - a,
    v = y - b,
    t = u * u * (3 - 2 * u),
    s = v * v * (3 - 2 * v),
    n = a + b * 349;
  return (
    ((1 - t) * values[n & 16383] + t * values[(n + 1) & 16383]) * (1 - s) +
    ((1 - t) * values[(n + 349) & 16383] + t * values[(n + 350) & 16383]) * s
  );
}
function fbm(x, y, l = 6) {
  let n = 0,
    k = 0.5;
  for (let i = 0; i < l; i++) {
    n += k * noise(x, y);
    x = x * 2.05 + 36;
    y = y * 2.03;
    k *= 0.52;
  }
  return n;
}
function glow(c, x, y, r, color, alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
function path(c, pts, stroke, width = 0.8, fill) {
  c.beginPath();
  for (const [x, y] of pts) c.lineTo(x, y);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
function star(c, x, y, r, col = "#ffd593") {
  glow(c, x, y, r * 1.8, col, 0.36);
  path(
    c,
    [
      [x - r, y],
      [x - r * 0.14, y - r * 0.12],
      [x, y - r * 1.4],
      [x + r * 0.14, y - r * 0.12],
      [x + r, y],
      [x + r * 0.14, y + r * 0.12],
      [x, y + r * 1.4],
      [x - r * 0.14, y + r * 0.12],
    ],
    null,
    0,
    col,
  );
}
function sky(canvas) {
  let w = canvas.clientWidth,
    h = canvas.clientHeight;
  const d = Math.min(devicePixelRatio, 1.5);
  canvas.width = w * d;
  canvas.height = h * d;
  const c = canvas.getContext("2d"),
    rand = rng(493);
  const temp = document.createElement("canvas");
  temp.width = Math.round(w * 0.76);
  temp.height = Math.round(h * 0.76);
  const m = temp.getContext("2d"),
    data = m.createImageData(temp.width, temp.height);
  // A band of fractured nebulae behind the instrument
  for (let i = 0; i < data.data.length; i += 4) {
    const x = ((i / 4) % temp.width) / temp.width,
      y = floor(i / 4 / temp.width) / temp.height;
    const q = fbm(x * 5, y * 3),
      f = fbm(x * 10 + q * 2, y * 5 + q * 1.5, 7);
    const dust =
      (0.08 +
        exp(-(((x * 0.53 + y - 0.78 + q * 0.19) * 5) ** 2)) * 0.86 +
        exp(-(((x - 0.731) * 4) ** 2))) *
      Math.max(0, f - 0.23) ** 2;
    const light =
      exp(-(((y - 0.82) * 6) ** 2)) *
      (0.28 + f) *
      (0.45 + 0.55 * sin(x * 14 + 5) ** 2);
    const g = rand() * 4;
    data.data[i] = 4 + g + dust * 88 + light * 65;
    data.data[i + 1] = 10 + g + dust * 162 + light * 95;
    data.data[i + 2] = 21 + g + dust * 200 + light * 108;
    data.data[i + 3] = 255;
  }
  m.putImageData(data, 0, 0);
  c.scale(d, d);
  c.drawImage(temp, 0, 0, w, h);
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < (w * h) / 117; i++) {
    const x = w * rand(),
      y = h * rand(),
      r = 0.36 + rand() ** 6 * 1.7;
    c.globalAlpha = 0.2 + rand() * 0.8;
    const color = i % 3 ? "#82c2ff" : "#ffc677";
    if (i % 73 === 0) star(c, x, y, 1 + rand() * 4, color);
    else {
      if (r > 1.7) glow(c, x, y, r * 4, color, 0.4);
      c.fillStyle = color;
      c.fillRect(x, y, r, r);
    }
  }
  c.globalAlpha = 1;
  for (const [x, y, scale] of [
    [0.04, 0.45, 0.5],
    [0.43, 0.22, 0.85],
    [0.89, 0.28, 0.72],
    [0.31, 0.82, 1],
    [0.81, 0.69, 0.7],
  ]) {
    const points = [
      [0, 0],
      [26, -19],
      [64, -8],
      [103, -34],
      [126, -75],
      [163, -66],
      [155, -34],
      [103, -34],
    ].map(([a, b]) => [x * w + a * scale, y * h + b * scale]);
    path(c, points, "#c9daff4a", 0.7);
    points.forEach(([a, b], i) => star(c, a, b, i % 2 ? 2 : 4));
  }
  c.globalCompositeOperation = "source-over";
  // Successive ranges get darker and sharper toward the foreground.
  for (let j = 0; j < 6; j++) {
    const color = [
      "#445d70",
      "#304960",
      "#243c50",
      "#13293d",
      "#0a1a2b",
      "#040c17",
    ][j];
    const top = [];
    for (let x = 0; x <= w; x += 1) {
      const a = x / w,
        k = fbm(x / (h * 0.29), j * 7 + 13, 8),
        edge = Math.pow(abs(a - 0.5) * 2, 3);
      const height =
        h *
        (0.87 +
          j * 0.045 -
          edge * 0.18 -
          k * (0.26 + edge * 0.23) +
          0.05 * sin(a * 15 + j * 5));
      top.push([x, height]);
    }
    const g = c.createLinearGradient(0, h * 0.58, 0, h);
    g.addColorStop(0, color);
    g.addColorStop(1, j < 3 ? "#526779" : "#07101e");
    path(c, [...top, [w, h], [0, h]], null, 0, g);
    for (const [x, y] of top) {
      if (y > h) continue;
      if (j < 4) {
        c.fillStyle = "#c5e3f504";
        c.fillRect(x, y, 1, rand() ** 3 * 44);
      }
      if (j >= 3 && rand() > 0.25) {
        let s = rand() ** 3 * (j - 1) * 6 + 2;
        path(
          c,
          [
            [x - s * 0.24, y + 3],
            [x, y - s],
            [x + s * 0.24, y + 3],
          ],
          null,
          0,
          color,
        );
      }
    }
    if (j === 3) {
      // Silhouette of the mountain pavilion
      const base = top[Math.floor(w * 0.925)];
      if (base) {
        const [x, y] = base;
        c.save();
        c.translate(x, y + 3);
        c.scale(h / 560, h / 560);
        c.fillStyle = color;
        c.fillRect(-10, -49, 20, 53);
        for (let i = 0; i < 5; i++) {
          const a = 21 - i * 2,
            b = -9 - i * 10;
          path(
            c,
            [
              [-a, b - 4],
              [-a + 5, b],
              [-4, b - 7],
              [0, b - 12],
              [4, b - 7],
              [a - 5, b],
              [a, b - 4],
              [a - 3, b + 2],
              [-a + 3, b + 2],
            ],
            null,
            0,
            color,
          );
          for (let k = 0; k < 4; k++)
            if (rand() > 0.24) {
              c.fillStyle = "#e7b477";
              c.fillRect(k * 4 - 7, b + 3, 1.6, 3);
              glow(c, k * 4 - 7, b + 3, 6, "#ffc780", 0.3);
            }
        }
        c.fillStyle = color;
        c.fillRect(-0.8, -74, 1.6, 27);
        c.restore();
      }
    }
    if (j < 4) {
      const haze = c.createLinearGradient(
        0,
        h * (0.59 + j * 0.046),
        0,
        h * (0.88 + j * 0.046),
      );
      haze.addColorStop(0, "#96caef00");
      haze.addColorStop(1, "#9bbedd52");
      c.fillStyle = haze;
      c.fillRect(0, h * 0.55, w, h);
    }
  }
  const shade = c.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, "#070e1722");
  shade.addColorStop(0.72, "#070e1700");
  shade.addColorStop(1, "#070e17");
  c.fillStyle = shade;
  c.fillRect(0, 0, w, h);
}
export function Sky() {
  const ref = useRef();
  useEffect(() => {
    const ob = new ResizeObserver(() => sky(ref.current));
    ob.observe(ref.current);
    return () => ob.disconnect();
  }, []);
  return (
    <div className="sky">
      <canvas ref={ref} />
      <i />
      <i />
      <i />
    </div>
  );
}
function ring(c, r, color, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.arc(0, 0, r, 0, T);
  c.stroke();
}
function dialLayer(layer) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1536;
  const c = canvas.getContext("2d");
  c.scale(2, 2);
  c.translate(384, 384);
  const gold = "#f2cb88",
    light = "#ffdfa1",
    dim = "#bc955cc9",
    bg = "#071420";
  function orbit(n, cb, offset = 0) {
    for (let i = 0; i < n; i++) {
      c.save();
      c.rotate((T * (i + offset)) / n);
      cb(i);
      c.restore();
    }
  }
  function ticks(r, n, len, a) {
    orbit(n, (i) => {
      const major = i % a === 0;
      c.fillStyle = major ? light : dim;
      c.fillRect(
        major ? -1 : -0.5,
        -r,
        major ? 2 : 1,
        len * (major ? 1 : 0.54),
      );
    });
  }
  function disk(r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(0, 0, r, 0, T);
    c.fill();
  }
  function words(text, r, size) {
    orbit(text.length, (i) => {
      c.fillStyle = light;
      c.font = size + "px XSerif,SimSun,serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text[i], 0, -r);
    });
  }
  if (layer === 0) {
    glow(c, 0, 0, 383, "#c67a35", 0.34);
    disk(296, "#09121fce");
    [318, 304, 301, 295, 283, 250, 246].forEach((r, i) =>
      ring(c, r, i % 3 ? dim : gold, i === 1 ? 2 : 0.95),
    );
    ticks(340, 360, 15, 5);
    ticks(293, 180, 10, 5);
    orbit(
      12,
      () =>
        path(
          c,
          [
            [0, -246],
            [0, -283],
          ],
          dim,
        ),
      0.5,
    );
    words("午未申酉戌亥子丑寅卯辰巳", 265, 24);
    orbit(12, (i) => {
      c.translate(0, -316);
      c.rotate(PI / 4);
      c.fillStyle = i % 3 ? gold : light;
      c.fillRect(-4, -4, 8, 8);
    });
  }
  if (layer === 1) {
    disk(242, "#0b1521d9");
    [241, 237, 220, 185, 174, 170, 137, 134].forEach((r, i) =>
      ring(c, r, i % 3 ? dim : gold, i === 5 ? 2.6 : 1.2),
    );
    ticks(232, 144, 9, 6);
    ticks(182, 128, 6, 4);
    const signs = [7, 6, 5, 4, 0, 1, 2, 3];
    orbit(8, (i) => {
      c.save();
      c.rotate(PI / 8);
      path(
        c,
        [
          [0, -237],
          [0, -170],
        ],
        gold,
      );
      path(
        c,
        [
          [-6, -223],
          [0, -233],
          [6, -223],
          [0, -214],
          [-6, -223],
        ],
        light,
        1,
        bg,
      );
      c.restore();
      c.fillStyle = light;
      c.shadowColor = "#f2ad52";
      c.shadowBlur = 9;
      for (let j = 0; j < 3; j++) {
        const y = -217 + j * 11;
        if (signs[i] & (1 << j)) c.fillRect(-33, y, 66, 7);
        else {
          c.fillRect(-33, y, 28, 7);
          c.fillRect(5, y, 28, 7);
        }
      }
    });
    words("乾兑离震坤艮坎巽", 154, 23);
    orbit(
      8,
      (i) => {
        star(c, 0, -152, 6);
      },
      0.5,
    );
  }
  if (layer === 2) {
    disk(130, "#07131f");
    ring(c, 128, gold, 2);
    ring(c, 108, gold);
    ticks(125, 96, 13, 4);
    orbit(8, () =>
      path(
        c,
        [
          [0, -101],
          [71, 71],
          [-101, 0],
          [0, -101],
        ],
        "#eeb66c97",
        1,
      ),
    );
    ring(c, 85, gold, 2);
    ring(c, 79, dim, 1);
    c.shadowColor = "#fdae4e";
    c.shadowBlur = 28;
    disk(75, gold);
    c.shadowBlur = 0;
    const g = c.createLinearGradient(-60, -61, 58, 65);
    g.addColorStop(0, "#fff9cd");
    g.addColorStop(0.5, "#ffda86");
    g.addColorStop(1, "#b97938");
    disk(74, g);
    c.fillStyle = "#0c1927";
    c.beginPath();
    c.arc(0, 0, 74, -PI / 2, PI / 2);
    c.arc(0, 37, 37, PI / 2, -PI / 2, true);
    c.arc(0, -37, 37, PI / 2, -PI / 2);
    c.fill();
    c.translate(0, -37);
    disk(10.5, light);
    c.translate(0, 74);
    disk(10.5, "#07101c");
  }
  if (layer === 3) {
    ring(c, 365, "#ddb87960", 1);
    ring(c, 351, "#ddb87977", 1);
    orbit(8, (i) => {
      path(
        c,
        [
          [0, -303],
          [0, -371],
        ],
        gold,
        1.3,
      );
      star(c, 0, -353, i % 2 ? 10 : 17);
      star(c, 0, -300, 5);
    });
    orbit(28, (i) => {
      star(c, 0, -366, i % 7 ? 3 : 7);
    });
  }
  return canvas;
}
function renderWheel(box, motion) {
  const layers = [0, 1, 2, 3].map(dialLayer);
  let tilt = 0,
    turn = 0,
    pitch = 0,
    drag,
    frame,
    time = 0,
    prev = 0,
    renderer,
    meshes,
    scene,
    camera;
  const viewport = document.createElement("canvas");
  const gl = viewport.getContext("webgl2", { alpha: true, antialias: true });
  if (gl) {
    renderer = new THREE.WebGLRenderer({
      canvas: viewport,
      context: gl,
      alpha: true,
      antialias: true,
    });
    renderer.setSize(1280, 1280, false);
    camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.z = 3.65;
    scene = new THREE.Scene();
    meshes = layers.map((canvas, i) => {
      const map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.MeshBasicMaterial({
          map,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      mesh.position.z = i * 0.045;
      mesh.renderOrder = i;
      scene.add(mesh);
      return mesh;
    });
    box.append(viewport);
  } else layers.forEach((c) => box.append(c));
  const draw = () => {
    const a = [time * 0.032, -time * 0.041, time * 0.11, -time * 0.015];
    if (gl) {
      scene.rotation.set(pitch, tilt, turn);
      meshes.forEach((m, i) => (m.rotation.z = a[i]));
      renderer.render(scene, camera);
    } else
      layers.forEach(
        (el, i) =>
          (el.style.transform =
            "perspective(950px) rotateX(" +
            -pitch +
            "rad) rotateY(" +
            tilt +
            "rad) rotate(" +
            (-turn - a[i]) +
            "rad)"),
      );
  };
  function loop(t) {
    frame = requestAnimationFrame(loop);
    if (t - prev < 40) return;
    if (!drag && motion.current) time += Math.min(0.06, (t - prev) / 1000);
    prev = t;
    if (!drag) {
      tilt *= 0.9;
      pitch *= 0.9;
    }
    if (drag || motion.current || abs(tilt) + abs(pitch) > 0.001) draw();
  }
  box.onpointerdown = (e) => {
    box.setPointerCapture(e.pointerId);
    drag = e;
  };
  box.onpointermove = (e) => {
    if (!drag) return;
    const b = box.getBoundingClientRect(),
      x = b.left + b.width / 2,
      y = b.top + b.height / 2;
    turn +=
      Math.atan2(drag.clientY - y, drag.clientX - x) -
      Math.atan2(e.clientY - y, e.clientX - x);
    tilt = ((e.clientX - x) / b.width) * 0.65;
    pitch = ((e.clientY - y) / b.height) * 0.65;
    drag = e;
    draw();
  };
  box.onpointerup = box.onpointercancel = () => (drag = null);
  draw();
  frame = requestAnimationFrame(loop);
  return {
    reset() {
      tilt = turn = pitch = time = 0;
      draw();
    },
    stop() {
      cancelAnimationFrame(frame);
      box.replaceChildren();
      meshes?.forEach((m) => {
        m.geometry.dispose();
        m.material.map.dispose();
        m.material.dispose();
      });
      renderer?.dispose();
    },
  };
}
export function Wheel() {
  const ref = useRef(),
    api = useRef(),
    motion = useRef(!matchMedia("(prefers-reduced-motion:reduce)").matches);
  const [running, play] = useState(motion.current);
  useEffect(() => {
    let alive = true;
    document.fonts.load("22px XSerif", "天").finally(() => {
      if (alive) api.current = renderWheel(ref.current, motion);
    });
    return () => {
      alive = false;
      api.current?.stop();
    };
  }, []);
  return (
    <div className="instrument">
      <div className="orbits">
        {[0, 1, 2].map((i) => (
          <i key={i} />
        ))}
      </div>
      <div className="wheel" ref={ref} title="拖动星盘，自由旋转" />
      <div className="motion">
        <button
          title={running ? "暂停旋转" : "自动旋转"}
          onClick={() => {
            motion.current = !running;
            play(!running);
          }}
        >
          {running ? <Pause /> : <Play />}
        </button>
        <button title="重置星盘" onClick={() => api.current?.reset()}>
          <RotateCcw />
        </button>
      </div>
    </div>
  );
}
