(() => {
  const STORAGE_KEY = "pixel_moto_racer_save_v1";

  const PARTS_CATALOG = {
    ENGINE: [
      { id: "eng_stock", name: "Stock 250cc", hp: 0, rpm: 0, wt: 0, nos: 0, price: 0, tier: "STOCK" },
      { id: "eng_forged", name: "Forged Piston Kit", hp: 18, rpm: 700, wt: -2, nos: 0, price: 8500, tier: "STREET" },
      { id: "eng_bigbore", name: "300cc Big Bore", hp: 36, rpm: 1200, wt: 1, nos: 0, price: 22000, tier: "PRO" },
      { id: "eng_billet", name: "Billet Race Block", hp: 62, rpm: 2000, wt: -3, nos: 0, price: 52000, tier: "FACTORY" }
    ],
    EXHAUST: [
      { id: "exh_stock", name: "Stock Pipe", hp: 0, rpm: 0, wt: 0, nos: 0, price: 0, tier: "STOCK" },
      { id: "exh_slip", name: "Alloy Slip-On", hp: 8, rpm: 300, wt: -3, nos: 0, price: 4500, tier: "STREET" },
      { id: "exh_full", name: "Full Ti Header", hp: 19, rpm: 650, wt: -6, nos: 0, price: 14500, tier: "PRO" },
      { id: "exh_gp", name: "GP Titanium System", hp: 34, rpm: 1100, wt: -8, nos: 0, price: 34000, tier: "FACTORY" }
    ],
    INTAKE: [
      { id: "int_stock", name: "Stock Airbox", hp: 0, rpm: 0, wt: 0, nos: 0, price: 0, tier: "STOCK" },
      { id: "int_filter", name: "High-Flow Filter", hp: 6, rpm: 250, wt: -1, nos: 0, price: 3500, tier: "STREET" },
      { id: "int_tb", name: "38mm Big Throttle", hp: 15, rpm: 500, wt: 0, nos: 0, price: 12000, tier: "PRO" },
      { id: "int_stack", name: "Velocity Stacks + ECU", hp: 28, rpm: 950, wt: -2, nos: 0, price: 29000, tier: "FACTORY" }
    ],
    CHASSIS: [
      { id: "chs_stock", name: "Stock Frame", hp: 0, rpm: 0, wt: 0, nos: 0, price: 0, tier: "STOCK" },
      { id: "chs_swing", name: "Extended Swingarm", hp: 0, rpm: 0, wt: 2, nos: 0, price: 6500, tier: "STREET" },
      { id: "chs_sub", name: "Light Subframe", hp: 0, rpm: 0, wt: -7, nos: 0, price: 16000, tier: "PRO" },
      { id: "chs_carbon", name: "Carbon Monocoque", hp: 4, rpm: 200, wt: -14, nos: 0, price: 38000, tier: "FACTORY" }
    ],
    NOS: [
      { id: "nos_stock", name: "Stock Bottle", hp: 0, rpm: 0, wt: 0, nos: 1, price: 0, tier: "STOCK" },
      { id: "nos_dry", name: "Dry Shot Kit", hp: 0, rpm: 0, wt: 2, nos: 2, price: 9000, tier: "STREET" },
      { id: "nos_wet", name: "Wet Dual-Stage", hp: 0, rpm: 0, wt: 4, nos: 3, price: 24000, tier: "PRO" },
      { id: "nos_nitro", name: "Direct-Port Nitro", hp: 0, rpm: 0, wt: 5, nos: 4, price: 48000, tier: "FACTORY" }
    ]
  };

  const CRATE_POOLS = {
    street: {
      cost: 5000,
      weights: { STOCK: 35, STREET: 50, PRO: 14, FACTORY: 1 }
    },
    pro: {
      cost: 18000,
      weights: { STOCK: 10, STREET: 35, PRO: 42, FACTORY: 13 }
    },
    factory: {
      cost: 45000,
      weights: { STOCK: 0, STREET: 15, PRO: 45, FACTORY: 40 }
    }
  };

  const GEAR_RATIOS = [0, 3.1, 2.25, 1.72, 1.38, 1.15, 0.98];

  const defaultState = () => ({
    cash: 25000,
    activeView: "garage",
    activeCategory: "ENGINE",
    owned: [
      "eng_stock",
      "exh_stock",
      "int_stock",
      "chs_stock",
      "nos_stock"
    ],
    equipped: {
      ENGINE: "eng_stock",
      EXHAUST: "exh_stock",
      INTAKE: "int_stock",
      CHASSIS: "chs_stock",
      NOS: "nos_stock"
    },
    tune: {
      launchRpm: 8000,
      nosMap: 2,
      wheelieAssist: 50
    }
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        equipped: { ...defaultState().equipped, ...(parsed.equipped || {}) },
        tune: { ...defaultState().tune, ...(parsed.tune || {}) },
        owned: Array.isArray(parsed.owned) && parsed.owned.length ? parsed.owned : defaultState().owned
      };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function findPart(id) {
    for (const cat of Object.keys(PARTS_CATALOG)) {
      const match = PARTS_CATALOG[cat].find((p) => p.id === id);
      if (match) return match;
    }
    return null;
  }

  function computeBikeStats() {
    let hp = 42;
    let rpm = 12500;
    let wt = 158;
    let nos = 1;

    for (const cat of Object.keys(state.equipped)) {
      const part = findPart(state.equipped[cat]);
      if (!part) continue;
      hp += part.hp;
      rpm += part.rpm;
      wt = Math.max(115, wt + part.wt);
      nos = Math.max(nos, part.nos);
    }

    let badge = "250CC";
    let bikeName = "STREET 250R";
    if (hp >= 145) {
      badge = "1000CC";
      bikeName = "APEX 1000RR";
    } else if (hp >= 105) {
      badge = "600CC";
      bikeName = "TRACK 600R";
    } else if (hp >= 70) {
      badge = "400CC";
      bikeName = "TURBO 400X";
    }

    return { hp, rpm, wt, nos, badge, bikeName };
  }

  const race = {
    running: false,
    throttle: false,
    nosActive: false,
    gear: 1,
    engineRpm: 1500,
    speedKmh: 0,
    distanceM: 0,
    wheelieDeg: 0,
    tireTemp: 0.25,
    finished: false,
    finishTime: 0,
    elapsed: 0,
    particles: []
  };

  function resetRaceRun() {
    const stats = computeBikeStats();
    race.running = true;
    race.gear = 1;
    race.engineRpm = Math.min(stats.rpm - 500, Math.max(2000, state.tune.launchRpm * 0.65));
    race.speedKmh = 0;
    race.distanceM = 0;
    race.wheelieDeg = 0;
    race.finished = false;
    race.finishTime = 0;
    race.elapsed = 0;
    race.particles = [];
  }

  // DOM References
  const viewEls = document.querySelectorAll(".view-panel");
  const navBtns = document.querySelectorAll(".nav-btn");
  const catTabs = document.querySelectorAll(".cat-btn");
  const partsListEl = document.getElementById("parts-list");
  const cashDisplayEl = document.getElementById("cash-display");
  const garageCanvas = document.getElementById("garage-canvas");
  const garageCtx = garageCanvas ? garageCanvas.getContext("2d") : null;
  const raceCanvas = document.getElementById("race-canvas");
  const raceCtx = raceCanvas ? raceCanvas.getContext("2d") : null;

  function setView(viewName) {
    state.activeView = viewName;
    navBtns.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.view === viewName));
    viewEls.forEach((sec) => sec.classList.toggle("is-active", sec.id === `view-${viewName}`));
    if (viewName === "race") {
      resetRaceRun();
    }
    renderAll();
  }

  function formatMoney(num) {
    return `$${Math.max(0, Math.floor(num)).toLocaleString("en-US")}`;
  }

  function formatStatDelta(part) {
    const out = [];
    if (part.hp) out.push(`${part.hp > 0 ? "+" : ""}${part.hp} HP`);
    if (part.rpm) out.push(`${part.rpm > 0 ? "+" : ""}${part.rpm} RPM`);
    if (part.wt) out.push(`${part.wt > 0 ? "+" : ""}${part.wt} KG`);
    if (part.nos > 1) out.push(`NOS LVL ${part.nos}`);
    return out.length ? out.join(" | ") : "BASE SPEC";
  }

  function renderTopAndGarage() {
    const stats = computeBikeStats();
    if (cashDisplayEl) cashDisplayEl.textContent = formatMoney(state.cash);

    const badgeEl = document.getElementById("bike-class-badge");
    const bikeNameEl = document.getElementById("active-bike-name");
    if (badgeEl) badgeEl.textContent = stats.badge;
    if (bikeNameEl) bikeNameEl.textContent = stats.bikeName;

    const hpEl = document.getElementById("stat-hp");
    const rpmEl = document.getElementById("stat-rpm");
    const wtEl = document.getElementById("stat-wt");
    const nosEl = document.getElementById("stat-nos");
    if (hpEl) hpEl.textContent = `${stats.hp} HP`;
    if (rpmEl) rpmEl.textContent = `${stats.rpm.toLocaleString("en-US")} RPM`;
    if (wtEl) wtEl.textContent = `${stats.wt} KG`;
    if (nosEl) nosEl.textContent = `LVL ${stats.nos}`;

    const slotMap = {
      ENGINE: "slot-engine",
      EXHAUST: "slot-exhaust",
      INTAKE: "slot-intake",
      CHASSIS: "slot-chassis",
      NOS: "slot-nos"
    };
    for (const [cat, elId] of Object.entries(slotMap)) {
      const el = document.getElementById(elId);
      const p = findPart(state.equipped[cat]);
      if (el && p) el.textContent = p.name;
    }

    const statusTag = document.getElementById("garage-status-tag");
    if (statusTag) {
      const pwrRatio = (stats.hp / stats.wt).toFixed(2);
      statusTag.textContent = `${pwrRatio} HP/KG`;
    }
  }

  function renderShop() {
    if (!partsListEl) return;
    catTabs.forEach((b) => b.classList.toggle("is-active", b.dataset.cat === state.activeCategory));

    const items = PARTS_CATALOG[state.activeCategory] || [];
    partsListEl.innerHTML = "";

    items.forEach((part) => {
      const isOwned = state.owned.includes(part.id);
      const isEquipped = state.equipped[state.activeCategory] === part.id;

      const card = document.createElement("div");
      card.className = "part-card";

      const meta = document.createElement("div");
      meta.className = "part-meta";

      const title = document.createElement("div");
      title.className = "part-name";
      title.textContent = `${part.name} [${part.tier}]`;

      const statsLine = document.createElement("div");
      statsLine.className = "part-stats";
      statsLine.textContent = formatStatDelta(part);

      meta.appendChild(title);
      meta.appendChild(statsLine);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pixel-btn";

      if (isEquipped) {
        btn.textContent = "EQUIPPED";
        btn.classList.add("btn-emerald");
      } else if (isOwned) {
        btn.textContent = "EQUIP";
        btn.classList.add("btn-cyan");
        btn.addEventListener("click", () => {
          state.equipped[state.activeCategory] = part.id;
          saveState();
          renderAll();
        });
      } else {
        const canAfford = state.cash >= part.price;
        btn.textContent = `BUY ${formatMoney(part.price)}`;
        btn.classList.add(canAfford ? "btn-blue" : "btn-crimson");
        btn.addEventListener("click", () => {
          if (state.cash < part.price) return;
          state.cash -= part.price;
          state.owned.push(part.id);
          state.equipped[state.activeCategory] = part.id;
          saveState();
          renderAll();
        });
      }

      card.appendChild(meta);
      card.appendChild(btn);
      partsListEl.appendChild(card);
    });
  }

  function renderTune() {
    const rpmInput = document.getElementById("tune-launch-rpm");
    const nosInput = document.getElementById("tune-nos-boost");
    const whlInput = document.getElementById("tune-wheelie-assist");
    const rpmOut = document.getElementById("tune-launch-readout");
    const nosOut = document.getElementById("tune-nos-readout");
    const whlOut = document.getElementById("tune-wheelie-readout");

    if (rpmInput && rpmOut) {
      rpmInput.value = String(state.tune.launchRpm);
      rpmOut.textContent = `${Number(state.tune.launchRpm).toLocaleString("en-US")} RPM`;
    }
    if (nosInput && nosOut) {
      nosInput.value = String(state.tune.nosMap);
      nosOut.textContent = `MAP ${state.tune.nosMap}`;
    }
    if (whlInput && whlOut) {
      whlInput.value = String(state.tune.wheelieAssist);
      whlOut.textContent = `${state.tune.wheelieAssist}%`;
    }
  }

  function openCrate(crateKey) {
    const poolCfg = CRATE_POOLS[crateKey];
    const logEl = document.getElementById("crate-result-box");
    if (!poolCfg || !logEl) return;

    if (state.cash < poolCfg.cost) {
      logEl.textContent = `NOT ENOUGH CASH (${formatMoney(poolCfg.cost)} NEEDED).`;
      return;
    }

    state.cash -= poolCfg.cost;

    // Pick tier
    const roll = Math.random() * 100;
    let acc = 0;
    let chosenTier = "STREET";
    for (const [tier, weight] of Object.entries(poolCfg.weights)) {
      acc += weight;
      if (roll <= acc) {
        chosenTier = tier;
        break;
      }
    }

    const allParts = Object.values(PARTS_CATALOG).flat().filter((p) => p.price > 0);
    const tierParts = allParts.filter((p) => p.tier === chosenTier);
    const candidates = tierParts.length ? tierParts : allParts;
    const won = candidates[Math.floor(Math.random() * candidates.length)];

    let extraMsg = "";
    if (!state.owned.includes(won.id)) {
      state.owned.push(won.id);
      extraMsg = "ADDED TO INVENTORY!";
    } else {
      const refund = Math.round(won.price * 0.45);
      state.cash += refund;
      extraMsg = `DUPLICATE -> +${formatMoney(refund)} REFUND`;
    }

    logEl.textContent = `UNBOXED [${won.tier}] ${won.name} (${formatStatDelta(won)}) — ${extraMsg}`;
    saveState();
    renderAll();
  }

  function drawPixelMoto(ctx, x, y, wheelieDeg, scale, accentColor, isMoving, tick) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((-wheelieDeg * Math.PI) / 180);
    ctx.scale(scale, scale);

    const spin = isMoving ? tick * 0.45 : 0;

    // Rear wheel
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(-22, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#4b5563";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = "#9ca3af";
    ctx.beginPath();
    ctx.moveTo(-22 - Math.cos(spin) * 8, -Math.sin(spin) * 8);
    ctx.lineTo(-22 + Math.cos(spin) * 8, Math.sin(spin) * 8);
    ctx.stroke();

    // Front wheel
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(24, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#4b5563";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = "#9ca3af";
    ctx.beginPath();
    ctx.moveTo(24 - Math.cos(spin) * 8, -Math.sin(spin) * 8);
    ctx.lineTo(24 + Math.cos(spin) * 8, Math.sin(spin) * 8);
    ctx.stroke();

    // Exhaust pipe
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-26, -7, 22, 4);

    // Fairing & tank
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(-20, -10);
    ctx.lineTo(14, -18);
    ctx.lineTo(28, -8);
    ctx.lineTo(16, -4);
    ctx.lineTo(-18, -5);
    ctx.closePath();
    ctx.fill();

    // Seat & rider silhouette
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(-14, -15, 14, 5);
    ctx.fillStyle = "#e5e7eb";
    ctx.fillRect(-8, -28, 10, 13);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(-4, -36, 11, 9);

    ctx.restore();
  }

  let animTick = 0;
  let lastFrameTime = performance.now();

  function updateRacePhysics(dt) {
    const stats = computeBikeStats();
    const ratio = GEAR_RATIOS[race.gear] || 1.2;
    const powerFactor = stats.hp / 160;
    const weightFactor = 160 / stats.wt;

    if (race.throttle) {
      if (race.speedKmh < 12) {
        // Tire burnout at the line
        race.tireTemp = Math.min(1, race.tireTemp + dt * 0.7);
        race.engineRpm = Math.min(stats.rpm, race.engineRpm + dt * 14000);
        if (Math.random() < 0.75) {
          race.particles.push({
            x: 110,
            y: 168,
            vx: -30 - Math.random() * 45,
            vy: -12 - Math.random() * 25,
            life: 0.45
          });
        }
      }

      const nosMult = race.nosActive && stats.nos > 0 ? 1 + stats.nos * 0.14 + state.tune.nosMap * 0.05 : 1;
      const gripBonus = 0.85 + race.tireTemp * 0.25;
      const accel = (28 * powerFactor * weightFactor * nosMult * gripBonus) / Math.sqrt(ratio);

      race.speedKmh = Math.min(340, race.speedKmh + accel * dt * 3.6);
      race.engineRpm = Math.min(
        stats.rpm + 400,
        Math.max(2200, 2400 + (race.speedKmh * ratio * 38))
      );

      const assistFactor = 1 - state.tune.wheelieAssist / 140;
      const targetWheelie = race.gear <= 3 ? Math.min(24, (accel * 0.42) * assistFactor) : 2;
      race.wheelieDeg += (targetWheelie - race.wheelieDeg) * Math.min(1, dt * 8);
    } else {
      race.speedKmh = Math.max(0, race.speedKmh - 26 * dt);
      race.engineRpm = Math.max(1200, race.engineRpm - 9000 * dt);
      race.wheelieDeg += (0 - race.wheelieDeg) * Math.min(1, dt * 10);
    }

    if (race.speedKmh > 1 && !race.finished) {
      race.elapsed += dt;
      const mps = race.speedKmh / 3.6;
      race.distanceM += mps * dt;
      if (race.distanceM >= 402) {
        race.distanceM = 402;
        race.finished = true;
        race.finishTime = race.elapsed;
        const payout = 3500 + Math.round(stats.hp * 25);
        state.cash += payout;
        saveState();
        renderTopAndGarage();
      }
    }

    race.particles = race.particles
      .map((pt) => ({
        ...pt,
        x: pt.x + pt.vx * dt,
        y: pt.y + pt.vy * dt,
        life: pt.life - dt
      }))
      .filter((pt) => pt.life > 0);
  }

  function renderCanvases(dt) {
    animTick += dt * 60;
    const stats = computeBikeStats();

    if (garageCtx && garageCanvas) {
      garageCtx.clearRect(0, 0, garageCanvas.width, garageCanvas.height);
      garageCtx.fillStyle = "#101622";
      garageCtx.fillRect(0, 0, garageCanvas.width, garageCanvas.height);

      // Garage grid floor & dyno roller
      garageCtx.fillStyle = "#1e293b";
      garageCtx.fillRect(0, 152, garageCanvas.width, 48);
      garageCtx.fillStyle = "#f59e0b";
      garageCtx.fillRect(140, 150, 200, 4);

      // Dyno bar graph
      const barH = Math.min(95, Math.round((stats.hp / 180) * 95));
      garageCtx.fillStyle = "#10b981";
      garageCtx.fillRect(36, 136 - barH, 16, barH);
      garageCtx.fillStyle = "#94a3b8";
      garageCtx.font = '8px "Press Start 2P", monospace';
      garageCtx.fillText("DYNO", 30, 148);

      drawPixelMoto(garageCtx, 240, 138, 0, 1.85, "#f59e0b", true, animTick * 0.35);
    }

    if (raceCtx && raceCanvas) {
      if (state.activeView === "race") {
        updateRacePhysics(dt);
      }

      raceCtx.clearRect(0, 0, raceCanvas.width, raceCanvas.height);
      raceCtx.fillStyle = "#0b1120";
      raceCtx.fillRect(0, 0, raceCanvas.width, raceCanvas.height);

      // Horizon & strip
      raceCtx.fillStyle = "#1e293b";
      raceCtx.fillRect(0, 156, raceCanvas.width, 64);

      const stripeOffset = Math.floor((race.distanceM * 18) % 48);
      raceCtx.fillStyle = "#e2e8f0";
      for (let sx = -stripeOffset; sx < raceCanvas.width; sx += 48) {
        raceCtx.fillRect(sx, 184, 24, 4);
      }

      // Smoke particles
      race.particles.forEach((pt) => {
        raceCtx.fillStyle = `rgba(226, 232, 240, ${Math.max(0, pt.life * 1.8)})`;
        raceCtx.fillRect(Math.round(pt.x), Math.round(pt.y), 8, 8);
      });

      const bikeX = 135 + Math.min(260, (race.distanceM / 402) * 260);
      drawPixelMoto(
        raceCtx,
        bikeX,
        144,
        race.wheelieDeg,
        1.65,
        race.nosActive ? "#ef4444" : "#38bdf8",
        race.speedKmh > 1,
        animTick * (0.2 + race.speedKmh * 0.01)
      );

      // Status banner on track
      raceCtx.fillStyle = "#f8fafc";
      raceCtx.font = '9px "Press Start 2P", monospace';
      if (race.finished) {
        raceCtx.fillStyle = "#10b981";
        raceCtx.fillText(`FINISH! ${race.finishTime.toFixed(2)}s — +CASH!`, 16, 24);
      } else {
        raceCtx.fillText("402M DRAG STRIP — HOLD GAS & SHIFT+", 16, 24);
      }

      const gearEl = document.getElementById("race-gear");
      const rpmEl = document.getElementById("race-rpm");
      const spdEl = document.getElementById("race-speed");
      const distEl = document.getElementById("race-dist");
      if (gearEl) gearEl.textContent = `GEAR: ${race.gear}`;
      if (rpmEl) rpmEl.textContent = `RPM: ${Math.round(race.engineRpm).toLocaleString("en-US")}`;
      if (spdEl) spdEl.textContent = `${Math.round(race.speedKmh)} KM/H`;
      if (distEl) distEl.textContent = `${Math.round(race.distanceM)} / 402M`;
    }
  }

  function renderAll() {
    renderTopAndGarage();
    renderShop();
    renderTune();
  }

  // Event Bindings
  navBtns.forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  catTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeCategory = btn.dataset.cat;
      renderShop();
    });
  });

  document.getElementById("btn-go-shop")?.addEventListener("click", () => setView("shop"));
  document.getElementById("btn-go-race")?.addEventListener("click", () => setView("race"));

  document.getElementById("tune-launch-rpm")?.addEventListener("input", (e) => {
    state.tune.launchRpm = Number(e.target.value);
    renderTune();
  });
  document.getElementById("tune-nos-boost")?.addEventListener("input", (e) => {
    state.tune.nosMap = Number(e.target.value);
    renderTune();
  });
  document.getElementById("tune-wheelie-assist")?.addEventListener("input", (e) => {
    state.tune.wheelieAssist = Number(e.target.value);
    renderTune();
  });
  document.getElementById("btn-save-tune")?.addEventListener("click", () => {
    saveState();
    const out = document.getElementById("tune-launch-readout");
    if (out) out.textContent = `${state.tune.launchRpm.toLocaleString("en-US")} RPM (SAVED)`;
  });
  document.getElementById("btn-reset-tune")?.addEventListener("click", () => {
    state.tune = { ...defaultState().tune };
    saveState();
    renderTune();
  });

  document.querySelectorAll("[data-crate]").forEach((btn) => {
    btn.addEventListener("click", () => openCrate(btn.dataset.crate));
  });

  const throttleBtn = document.getElementById("btn-throttle");
  const shiftUpBtn = document.getElementById("btn-shift-up");
  const shiftDownBtn = document.getElementById("btn-shift-down");
  const nosBtn = document.getElementById("btn-nos");

  const setThrottle = (active) => {
    if (race.finished && active) resetRaceRun();
    race.throttle = active;
  };

  ["pointerdown", "touchstart", "mousedown"].forEach((ev) => {
    throttleBtn?.addEventListener(ev, (e) => {
      e.preventDefault();
      setThrottle(true);
    });
    nosBtn?.addEventListener(ev, (e) => {
      e.preventDefault();
      race.nosActive = true;
    });
  });

  ["pointerup", "pointercancel", "pointerleave", "touchend", "mouseup"].forEach((ev) => {
    throttleBtn?.addEventListener(ev, () => setThrottle(false));
    nosBtn?.addEventListener(ev, () => {
      race.nosActive = false;
    });
  });

  shiftUpBtn?.addEventListener("click", () => {
    if (race.gear < GEAR_RATIOS.length - 1) {
      race.gear += 1;
      race.engineRpm = Math.max(2000, race.engineRpm * 0.72);
    }
  });

  shiftDownBtn?.addEventListener("click", () => {
    if (race.gear > 1) {
      race.gear -= 1;
      race.engineRpm = Math.min(computeBikeStats().rpm + 500, race.engineRpm * 1.25);
    }
  });

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    renderCanvases(dt);
    requestAnimationFrame(loop);
  }

  renderAll();
  requestAnimationFrame(loop);
})();
