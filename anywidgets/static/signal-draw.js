function render({ model, el }) {
  const root = document.createElement("div");
  root.className = "can-signal-widget";
  el.innerHTML = "";
  el.appendChild(root);

  const controls = document.createElement("div");
  controls.className = "can-signal-controls";
  root.appendChild(controls);

  const durationLabel = document.createElement("label");
  durationLabel.textContent = "duration ";
  const durationValue = document.createElement("span");
  const durationSlider = document.createElement("input");
  durationSlider.type = "range";
  durationSlider.min = "1";
  durationSlider.max = "120";
  durationSlider.step = "1";
  durationSlider.value = model.get("time_max") ?? 10;
  durationLabel.appendChild(durationSlider);
  durationLabel.appendChild(durationValue);
  controls.appendChild(durationLabel);

  function numericControl(labelText, trait, step) {
    const label = document.createElement("label");
    label.textContent = labelText + " ";
    const input = document.createElement("input");
    input.type = "number";
    input.step = step;
    input.value = model.get(trait);
    input.addEventListener("change", () => {
      const value = Number(input.value);
      if (Number.isFinite(value)) {
        model.set(trait, value);
        model.save_changes();
        draw();
      }
    });
    label.appendChild(input);
    controls.appendChild(label);
    return input;
  }

  const minInput = numericControl("y min", "value_min", "0.1");
  const maxInput = numericControl("y max", "value_max", "0.1");

  const undo = document.createElement("button");
  undo.type = "button";
  undo.textContent = "Undo point";
  undo.addEventListener("click", () => {
    const points = [...(model.get("points") || [])];
    points.pop();
    model.set("points", points);
    model.save_changes();
    draw();
  });
  controls.appendChild(undo);

  const clear = document.createElement("button");
  clear.type = "button";
  clear.textContent = "Clear";
  clear.className = "danger";
  clear.addEventListener("click", () => {
    model.set("points", []);
    model.save_changes();
    draw();
  });
  controls.appendChild(clear);

  const hint = document.createElement("span");
  hint.className = "hint";
  hint.textContent = "drag blank space to add points; drag an existing point to move it";
  controls.appendChild(hint);

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("can-signal-svg");
  root.appendChild(svg);

  const width = model.get("width") || 840;
  const height = model.get("height") || 390;
  const margin = { left: 64, right: 24, top: 22, bottom: 48 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;
  let drawing = false;
  let movingIndex = null;
  let hoverIndex = null;
  let last = null;
  const hitRadiusPx = 12;

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "auto");

  function getTimeMax() { return Number(model.get("time_max") || 10); }
  function getYMin() { return Number(model.get("value_min") ?? 0); }
  function getYMax() {
    const ymin = getYMin();
    const ymax = Number(model.get("value_max") ?? 100);
    return ymax === ymin ? ymin + 1 : ymax;
  }
  function sx(t) { return margin.left + (t / getTimeMax()) * plotW; }
  function sy(value) { return margin.top + plotH * (1 - (value - getYMin()) / (getYMax() - getYMin())); }
  function tx(px) { return Math.max(0, Math.min(getTimeMax(), ((px - margin.left) / plotW) * getTimeMax())); }
  function ty(py) { return Math.max(getYMin(), Math.min(getYMax(), getYMin() + (1 - ((py - margin.top) / plotH)) * (getYMax() - getYMin()))); }
  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }
  function pointerToSvg(event) {
    const rect = svg.getBoundingClientRect();
    return {
      px: ((event.clientX - rect.left) / rect.width) * width,
      py: ((event.clientY - rect.top) / rect.height) * height,
    };
  }
  function inside(px, py) {
    return px >= margin.left && px <= width - margin.right && py >= margin.top && py <= height - margin.bottom;
  }
  function pathFrom(points) {
    return points.map((p, index) => `${index === 0 ? "M" : "L"}${sx(p.t)},${sy(p.value)}`).join(" ");
  }
  function sortedPoints() {
    return [...(model.get("points") || [])].sort((a, b) => a.t - b.t);
  }
  function savePoints(points) {
    model.set("points", points.map(p => ({ t: Number(p.t), value: Number(p.value) })));
    model.save_changes();
  }
  function findPointNear(px, py) {
    const points = model.get("points") || [];
    let bestIndex = null;
    let bestDistance = Infinity;
    for (let index = 0; index < points.length; index++) {
      const point = points[index];
      const distance = Math.hypot(sx(Number(point.t)) - px, sy(Number(point.value)) - py);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    }
    return bestDistance <= hitRadiusPx ? bestIndex : null;
  }
  function setHoverIndex(index) {
    if (hoverIndex === index) return;
    hoverIndex = index;
    draw();
  }
  function movePoint(index, px, py) {
    if (index === null || !inside(px, py)) return;
    const points = [...(model.get("points") || [])];
    points[index] = { t: tx(px), value: ty(py) };
    savePoints(points);
    draw();
  }

  function draw() {
    const timeMax = getTimeMax();
    const yMin = getYMin();
    const yMax = getYMax();
    durationSlider.value = String(timeMax);
    durationValue.textContent = ` ${timeMax.toFixed(0)} s`;
    minInput.value = String(yMin);
    maxInput.value = String(yMax);
    svg.innerHTML = "";
    svg.appendChild(svgEl("rect", { x: 0, y: 0, width, height, rx: 12, fill: "var(--can-plot-bg)" }));

    for (let i = 0; i <= 5; i++) {
      const t = (timeMax * i) / 5;
      svg.appendChild(svgEl("line", { x1: sx(t), y1: margin.top, x2: sx(t), y2: margin.top + plotH, class: "grid" }));
      svg.appendChild(svgEl("text", { x: sx(t), y: height - 21, class: "tick", "text-anchor": "middle" })).textContent = `${t.toFixed(timeMax <= 10 ? 1 : 0)}s`;
    }
    for (let i = 0; i <= 5; i++) {
      const value = yMin + ((yMax - yMin) * i) / 5;
      svg.appendChild(svgEl("line", { x1: margin.left, y1: sy(value), x2: width - margin.right, y2: sy(value), class: "grid" }));
      svg.appendChild(svgEl("text", { x: margin.left - 10, y: sy(value) + 4, class: "tick", "text-anchor": "end" })).textContent = value.toFixed(1);
    }

    const points = sortedPoints();
    if (points.length >= 2) {
      svg.appendChild(svgEl("path", { d: pathFrom(points), fill: "none", stroke: "#2563eb", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    }
    const rawPoints = model.get("points") || [];
    rawPoints.forEach((point, index) => {
      const active = index === movingIndex || index === hoverIndex;
      const circle = svgEl("circle", {
        cx: sx(Number(point.t)),
        cy: sy(Number(point.value)),
        r: active ? 7 : 4.5,
        fill: active ? "#1d4ed8" : "#2563eb",
        stroke: active ? "#facc15" : "white",
        "stroke-width": active ? 3 : 1.5,
        class: "node",
      });
      const title = svgEl("title");
      title.textContent = `t=${Number(point.t).toFixed(3)}s, value=${Number(point.value).toFixed(3)}`;
      circle.appendChild(title);
      svg.appendChild(circle);
    });

    svg.appendChild(svgEl("line", { x1: margin.left, y1: margin.top + plotH, x2: width - margin.right, y2: margin.top + plotH, class: "axis" }));
    svg.appendChild(svgEl("line", { x1: margin.left, y1: margin.top, x2: margin.left, y2: margin.top + plotH, class: "axis" }));
    svg.appendChild(svgEl("text", { x: width / 2, y: height - 6, class: "label", "text-anchor": "middle" })).textContent = "time (s)";
    svg.appendChild(svgEl("text", { x: 16, y: height / 2, class: "label", transform: `rotate(-90 16 ${height / 2})`, "text-anchor": "middle" })).textContent = "physical signal value";
  }

  function addPoint(event) {
    const { px, py } = pointerToSvg(event);
    if (!inside(px, py)) return;
    if (last && Math.hypot(px - last.px, py - last.py) < 5) return;
    last = { px, py };
    const points = [...(model.get("points") || [])];
    points.push({ t: tx(px), value: ty(py) });
    savePoints(points);
    draw();
  }

  durationSlider.addEventListener("input", () => {
    const timeMax = Number(durationSlider.value);
    const points = (model.get("points") || []).map(p => ({ t: Math.min(Number(p.t), timeMax), value: Number(p.value) }));
    model.set("time_max", timeMax);
    model.set("points", points);
    model.save_changes();
    draw();
  });

  svg.addEventListener("pointerdown", event => {
    const { px, py } = pointerToSvg(event);
    if (!inside(px, py)) return;
    movingIndex = findPointNear(px, py);
    drawing = movingIndex === null;
    last = null;
    svg.setPointerCapture(event.pointerId);
    if (movingIndex === null) {
      hoverIndex = null;
      svg.style.cursor = "crosshair";
      addPoint(event);
    } else {
      hoverIndex = movingIndex;
      svg.style.cursor = "grabbing";
      movePoint(movingIndex, px, py);
    }
  });
  svg.addEventListener("pointermove", event => {
    const { px, py } = pointerToSvg(event);
    if (movingIndex !== null) {
      movePoint(movingIndex, px, py);
    } else if (drawing) {
      addPoint(event);
    } else {
      const nearIndex = findPointNear(px, py);
      svg.style.cursor = nearIndex === null ? "crosshair" : "grab";
      setHoverIndex(nearIndex);
    }
  });
  svg.addEventListener("pointerup", event => {
    drawing = false;
    movingIndex = null;
    last = null;
    svg.style.cursor = hoverIndex === null ? "crosshair" : "grab";
    draw();
    try { svg.releasePointerCapture(event.pointerId); } catch {}
  });
  svg.addEventListener("pointerleave", () => { drawing = false; movingIndex = null; hoverIndex = null; last = null; svg.style.cursor = "crosshair"; draw(); });

  model.on("change:points", draw);
  model.on("change:time_max", draw);
  model.on("change:value_min", draw);
  model.on("change:value_max", draw);
  draw();
}

export default { render };
