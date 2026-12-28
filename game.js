const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const V_WIDTH = 1280;
const V_HEIGHT = 720;
let scaleX = 1, scaleY = 1;

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    scaleX = canvas.width / V_WIDTH;
    scaleY = canvas.height / V_HEIGHT;
    ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize);
resize();

// Parts Catalog (Moto equivalents of PCR)
const SHOP_PARTS = [
    // Engine
    { id: "bore_58", cat: "ENGINE", name: "58mm Big Bore Kit", price: 18500, hp: 18, weight: 0, grip: 0, maxRpm: 400 },
    { id: "bore_65", cat: "ENGINE", name: "65mm Forged + Stroker", price: 62000, hp: 48, weight: -2, grip: 0, maxRpm: 1200 },
    { id: "ti_valves", cat: "ENGINE", name: "Titanium Valves & Cams", price: 45000, hp: 32, weight: -3, grip: 0, maxRpm: 1500 },
    // Exhaust
    { id: "slip_on", cat: "EXHAUST", name: "Carbon Slip-On Pipe", price: 14000, hp: 12, weight: -2, grip: 0, maxRpm: 200 },
    { id: "full_ti", cat: "EXHAUST", name: "Full Titanium System", price: 48000, hp: 28, weight: -5, grip: 0, maxRpm: 600 },
    { id: "stinger", cat: "EXHAUST", name: "Open Drag Stinger", price: 85000, hp: 44, weight: -6, grip: 0, maxRpm: 900 },
    // Induction
    { id: "tb_38", cat: "INTAKE", name: "38mm Big Throttle Body", price: 16000, hp: 15, weight: 0, grip: 0, maxRpm: 300 },
    { id: "turbo_s1", cat: "INTAKE", name: "Street Turbo Kit GT15", price: 95000, hp: 65, weight: 4, grip: 0, maxRpm: 500 },
    // Chassis / Grip
    { id: "slicks", cat: "CHASSIS", name: "Drag Slick Tires", price: 22000, hp: 0, weight: -1, grip: 180, maxRpm: 0 },
    { id: "swingarm_6", cat: "CHASSIS", name: "+6 in Drag Swingarm", price: 32000, hp: 0, weight: -2, grip: 120, maxRpm: 0, wheelieResist: 0.45 },
    { id: "carbon_body", cat: "CHASSIS", name: "Carbon Fairings", price: 54000, hp: 0, weight: -12, grip: 0, maxRpm: 0 },
    // NOS
    { id: "nos_2lb", cat: "NOS", name: "2LB Nitrous Bottle", price: 28000, hp: 0, weight: 1, grip: 0, maxRpm: 0, nosBonus: 35 },
    { id: "nos_5lb", cat: "NOS", name: "5LB Pro Nitrous Kit", price: 68000, hp: 0, weight: 2, grip: 0, maxRpm: 0, nosBonus: 65 }
];

const CRATE_LOOT = [
    { id: "crate_gold_pipe", name: "24K GOLD DRAG PIPE", cat: "EXHAUST", rarity: "SUPER RARE (4%)", hp: 55, weight: -10, grip: 0, maxRpm: 1200, color: "#ffd700" },
    { id: "crate_v4_2t", name: "2-STROKE V4 CRATE ENGINE", cat: "ENGINE", rarity: "SUPER RARE (4%)", hp: 110, weight: -8, grip: 0, maxRpm: 2500, color: "#ffd700" },
    { id: "crate_carb_swing", name: "CARBON DRAG SWINGARM", cat: "CHASSIS", rarity: "EPIC (11%)", hp: 0, weight: -8, grip: 200, maxRpm: 0, wheelieResist: 0.65, color: "#da55ff" },
    { id: "crate_nos_5lb", name: "PRO NOS 5LB BOTTLE", cat: "NOS", rarity: "EPIC (11%)", hp: 0, weight: 1, grip: 0, maxRpm: 0, nosBonus: 80, color: "#da55ff" },
    { id: "crate_qs_v2", name: "QUICKSHIFTER V2", cat: "ENGINE", rarity: "RARE (25%)", hp: 20, weight: -1, grip: 50, maxRpm: 600, color: "#55aaff" },
    { id: "crate_cam", name: "FORGED CAMSHAFTS", cat: "ENGINE", rarity: "RARE (25%)", hp: 22, weight: -1, grip: 0, maxRpm: 800, color: "#55aaff" },
    { id: "crate_pipe", name: "STREET EXHAUST", cat: "EXHAUST", rarity: "COMMON (60%)", hp: 10, weight: -2, grip: 0, maxRpm: 100, color: "#aaaaaa" },
    { id: "crate_rims", name: "ALLOY RIMS", cat: "CHASSIS", rarity: "COMMON (60%)", hp: 0, weight: -4, grip: 40, maxRpm: 0, color: "#aaaaaa" }
];

const DEFAULT_SAVE = {
    cash: 1124500,
    diamonds: 42,
    crates: 3,
    selectedBike: 0,
    inventory: [],
    bikes: [
        {
            id: 0, name: "DRAG-150", style: "underbone", color: "#e62222", accent: "#ffd700",
            baseHp: 95, baseWeight: 95, baseGrip: 680, baseMaxRpm: 12500, bestEt: 7.642,
            equipped: { ENGINE: null, EXHAUST: null, INTAKE: null, CHASSIS: null, NOS: null },
            tune: { frontSprocket: 15, rearSprocket: 38, launchRpm: 8500, shiftRpm: 12200 }
        },
        {
            id: 1, name: "ZX-10R DRAG", style: "superbike", color: "#2277e6", accent: "#ffdd22",
            baseHp: 195, baseWeight: 170, baseGrip: 860, baseMaxRpm: 14500, bestEt: 6.910,
            equipped: { ENGINE: null, EXHAUST: null, INTAKE: null, CHASSIS: null, NOS: null },
            tune: { frontSprocket: 16, rearSprocket: 41, launchRpm: 9200, shiftRpm: 14000 }
        },
        {
            id: 2, name: "SCOOT-125", style: "scooter", color: "#bbbbcc", accent: "#33333d",
            baseHp: 38, baseWeight: 78, baseGrip: 560, baseMaxRpm: 10500, bestEt: 10.120,
            equipped: { ENGINE: null, EXHAUST: null, INTAKE: null, CHASSIS: null, NOS: null },
            tune: { frontSprocket: 14, rearSprocket: 42, launchRpm: 7000, shiftRpm: 9800 }
        }
    ]
};

let player = JSON.parse(JSON.stringify(DEFAULT_SAVE));
if (localStorage.getItem('pixel_moto_racer_v2')) {
    try {
        player = Object.assign({}, DEFAULT_SAVE, JSON.parse(localStorage.getItem('pixel_moto_racer_v2')));
    } catch (_) {}
}

function saveGame() {
    localStorage.setItem('pixel_moto_racer_v2', JSON.stringify(player));
}

function getBikeStats(bike) {
    let hp = bike.baseHp;
    let weight = bike.baseWeight;
    let grip = bike.baseGrip;
    let maxRpm = bike.baseMaxRpm;
    let wheelieResist = 0.0;
    let nosBonus = 30;
    for (const slot of Object.keys(bike.equipped)) {
        const part = bike.equipped[slot];
        if (part) {
            hp += part.hp || 0;
            weight += part.weight || 0;
            grip += part.grip || 0;
            maxRpm += part.maxRpm || 0;
            wheelieResist += part.wheelieResist || 0;
            if (part.nosBonus) nosBonus = Math.max(nosBonus, part.nosBonus);
        }
    }
    return {
        hp: Math.max(20, hp),
        weight: Math.max(55, weight),
        grip: Math.max(300, grip),
        maxRpm: Math.max(9000, maxRpm),
        wheelieResist: Math.min(0.85, wheelieResist),
        nosBonus
    };
}

// Screens: "GARAGE", "SHOP", "TUNE", "CRATES", "DRAG_RACE"
let currentScreen = "GARAGE";
let shopCategory = "ENGINE";
let shopScroll = 0;

let touchAreas = [];
let crateSpinning = false;
let rolledItem = null;
let statusMessage = "";
let statusTimer = 0;

function showToast(msg) {
    statusMessage = msg;
    statusTimer = 110;
}

// Race state
let race = {
    state: "STAGING",
    timer: 0,
    countdown: 0,
    finishTime: "0.000",
    speed: 0,
    distance: 0,
    rpm: 1000,
    gear: 0,
    clutch: false,
    nosActive: false,
    nosRemaining: 100,
    tucking: false,
    wheelieAngle: 0,
    opponentDist: 0,
    treeLights: [0, 0, 0, 0],
    scrollX: 0
};

function drawPixelText(text, x, y, size, color, align = "left") {
    ctx.font = `bold ${size}px 'Courier New', monospace`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
}

function drawButton(text, x, y, w, h, bg, textCol, callback, borderColor = "#ffffff") {
    ctx.fillStyle = "#0a0a0e";
    ctx.fillRect(x + 4, y + 4, w, h);
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    drawPixelText(text, x + w / 2, y + h / 2 + Math.floor(h * 0.14), Math.max(12, Math.floor(h * 0.34)), textCol, "center");
    touchAreas.push({ x, y, w, h, callback });
}

// Detailed pixel-art motorcycle sprite renderer
function drawPixelBike(bike, x, y, scale = 1, angleDeg = 0, exhaustFlame = false, tucking = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-angleDeg * Math.PI / 180);
    ctx.scale(scale, scale);

    const hasExtendedArm = bike.equipped && bike.equipped.CHASSIS && (bike.equipped.CHASSIS.wheelieResist || 0) > 0;
    const rearOffset = hasExtendedArm ? -48 : -34;

    // Ground shadow (only when grounded)
    if (Math.abs(angleDeg) < 2) {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(rearOffset - 16, 20, 118, 8);
    }

    // Rear tire & rim
    ctx.fillStyle = "#111116";
    ctx.fillRect(rearOffset - 14, -4, 28, 28);
    ctx.fillStyle = "#555562";
    ctx.fillRect(rearOffset - 9, 1, 18, 18);
    ctx.fillStyle = bike.accent || "#ffd700";
    ctx.fillRect(rearOffset - 5, 5, 10, 10);

    // Front tire & rim
    ctx.fillStyle = "#111116";
    ctx.fillRect(46, -2, 26, 26);
    ctx.fillStyle = "#555562";
    ctx.fillRect(51, 3, 16, 16);
    ctx.fillStyle = bike.accent || "#ffd700";
    ctx.fillRect(55, 7, 8, 8);

    // Extended swingarm
    ctx.fillStyle = hasExtendedArm ? "#9999aa" : "#666677";
    ctx.fillRect(rearOffset + 2, 7, Math.abs(rearOffset) + 4, 6);

    // Exhaust drag pipe
    const goldPipe = bike.equipped && bike.equipped.EXHAUST && bike.equipped.EXHAUST.id === "crate_gold_pipe";
    ctx.fillStyle = goldPipe ? "#ffd700" : "#b8b8c8";
    ctx.fillRect(-10, 10, 42, 6);
    ctx.fillStyle = goldPipe ? "#ffaa00" : "#6677aa";
    ctx.fillRect(rearOffset + 6, 8, 26, 5);

    if (exhaustFlame) {
        ctx.fillStyle = "#ff5500";
        ctx.fillRect(rearOffset - 18, 5, 22, 9);
        ctx.fillStyle = "#ffee44";
        ctx.fillRect(rearOffset - 10, 7, 12, 5);
    }

    // Engine block
    ctx.fillStyle = "#3a3a46";
    ctx.fillRect(-6, -4, 34, 18);
    ctx.fillStyle = "#777788";
    ctx.fillRect(0, -1, 14, 12);

    // Frame & Bodywork per style
    ctx.fillStyle = bike.color;
    if (bike.style === "scooter") {
        // Step-through scooter fairing
        ctx.fillRect(-28, -16, 40, 14);
        ctx.fillRect(28, -28, 18, 30);
        ctx.fillRect(24, -14, 24, 14);
        ctx.fillStyle = "#1a1a22"; // Seat
        ctx.fillRect(-26, -20, 34, 6);
        ctx.fillRect(36, -38, 10, 10); // Handlebar stem
    } else if (bike.style === "superbike") {
        // Full fairing sportbike
        ctx.fillRect(-26, -22, 72, 16);
        ctx.fillRect(26, -30, 30, 26); // nose fairing
        ctx.fillStyle = "#1a1a22"; // Seat
        ctx.fillRect(-18, -20, 28, 6);
        ctx.fillStyle = "#88ccff"; // Windshield
        ctx.fillRect(42, -34, 14, 8);
    } else {
        // Underbone / Drag-150
        ctx.fillRect(-26, -16, 66, 12);
        ctx.fillRect(22, -26, 26, 18);
        ctx.fillStyle = "#1a1a22";
        ctx.fillRect(-22, -20, 32, 6);
    }

    // Front forks
    ctx.fillStyle = "#d0d0de";
    ctx.fillRect(44, -22, 6, 30);

    // Rider (only drawn when racing / tucking)
    if (tucking !== null) {
        const dropY = tucking ? 6 : 0;
        ctx.fillStyle = "#22222c"; // suit torso
        ctx.fillRect(-8, -32 + dropY, 22, 14);
        ctx.fillStyle = "#ff3333"; // helmet
        ctx.fillRect(6 + (tucking ? 8 : 0), -44 + dropY, 14, 13);
        ctx.fillStyle = "#111116"; // visor
        ctx.fillRect(14 + (tucking ? 8 : 0), -40 + dropY, 6, 5);
    }

    ctx.restore();
}

function renderTopBar(titleOverride = null) {
    ctx.fillStyle = "#111116";
    ctx.fillRect(0, 0, V_WIDTH, 70);
    ctx.fillStyle = "#22222c";
    ctx.fillRect(0, 68, V_WIDTH, 2);

    drawButton("GARAGE", 20, 12, 110, 46, currentScreen === "GARAGE" ? "#22b3a5" : "#33333d", "#ffffff", () => currentScreen = "GARAGE");
    drawButton("PARTS SHOP", 140, 12, 140, 46, currentScreen === "SHOP" ? "#22b3a5" : "#33333d", "#ffffff", () => currentScreen = "SHOP");
    drawButton("TUNE", 290, 12, 100, 46, currentScreen === "TUNE" ? "#22b3a5" : "#33333d", "#ffffff", () => currentScreen = "TUNE");

    if (titleOverride) {
        drawPixelText(titleOverride, 560, 43, 24, "#ffcc33", "center");
    }

    drawPixelText(`CRATES:${player.crates}`, 760, 42, 20, "#df9d36");
    drawPixelText(`DIA:${player.diamonds}`, 905, 42, 20, "#36dfdf");
    drawPixelText(`$ ${player.cash.toLocaleString()}`, 1020, 42, 20, "#55ff55");
}

function renderGarage() {
    touchAreas = [];

    // Sky & clouds
    ctx.fillStyle = "#5ca5df";
    ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT * 0.45);
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 4; i++) {
        ctx.fillRect(120 + i * 310, 95 + (i % 2) * 20, 140, 30);
    }

    // Garage asphalt & building
    ctx.fillStyle = "#33333a";
    ctx.fillRect(0, V_HEIGHT * 0.45, V_WIDTH, V_HEIGHT * 0.55);
    ctx.fillStyle = "#222228";
    ctx.fillRect(360, V_HEIGHT * 0.20, 560, V_HEIGHT * 0.36);
    ctx.fillStyle = "#99999f";
    ctx.fillRect(460, V_HEIGHT * 0.31, 280, V_HEIGHT * 0.25);
    drawPixelText("GARAGE", 600, V_HEIGHT * 0.27, 26, "#ff3333", "center");

    // Parking slot lines
    ctx.strokeStyle = "#888894";
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
        ctx.strokeRect(100 + i * 300, V_HEIGHT * 0.65, 220, 18);
    }

    renderTopBar();

    // Draw all 3 bikes in parking lot
    player.bikes.forEach((b, idx) => {
        const bx = 210 + idx * 300;
        const by = V_HEIGHT * 0.62;
        drawPixelBike(b, bx, by, idx === player.selectedBike ? 1.45 : 1.15, 0, false, null);

        // Tap box to switch bike
        touchAreas.push({
            x: bx - 90, y: by - 60, w: 180, h: 100,
            callback: () => { player.selectedBike = idx; saveGame(); }
        });

        if (idx === player.selectedBike) {
            const bounce = Math.sin(Date.now() / 160) * 7;
            ctx.fillStyle = "#2288ff";
            ctx.beginPath();
            ctx.moveTo(bx - 12, by - 78 + bounce);
            ctx.lineTo(bx + 12, by - 78 + bounce);
            ctx.lineTo(bx, by - 54 + bounce);
            ctx.closePath();
            ctx.fill();
            drawPixelText(b.name, bx, by - 88 + bounce, 18, "#ffffff", "center");
        }
    });

    // Stats card for selected bike
    const bike = player.bikes[player.selectedBike];
    const st = getBikeStats(bike);
    ctx.fillStyle = "rgba(17,17,22,0.9)";
    ctx.fillRect(30, 95, 300, 175);
    ctx.strokeStyle = "#444455";
    ctx.strokeRect(30, 95, 300, 175);
    drawPixelText(`${bike.name} STATS`, 48, 125, 20, "#ffcc33");
    drawPixelText(`HP: ${st.hp}`, 48, 155, 18, "#55ff55");
    drawPixelText(`WEIGHT: ${st.weight} KG`, 48, 180, 18, "#ffffff");
    drawPixelText(`GRIP: ${st.grip}`, 48, 205, 18, "#36dfdf");
    drawPixelText(`MAX RPM: ${st.maxRpm}`, 48, 230, 18, "#ffaa00");
    drawPixelText(`BEST 1/4: ${bike.bestEt.toFixed(3)}s`, 48, 255, 18, "#ff77ff");

    // Right side PCR menu
    drawButton("PARTS SHOP", 1020, 110, 220, 62, "#33333d", "#ffffff", () => currentScreen = "SHOP");
    drawButton("TUNE SPROCKET", 1020, 190, 220, 62, "#33333d", "#ffffff", () => currentScreen = "TUNE");
    drawButton(`OPEN CRATES (${player.crates})`, 1020, 270, 220, 62, "#d48817", "#ffffff", () => {
        if (player.crates > 0) currentScreen = "CRATES";
        else showToast("No crates left! Win races to earn more.");
    });
    drawButton("DRIVE / RACE", 1020, 380, 220, 95, "#22b544", "#ffffff", startRacePrep);
}

function renderShop() {
    touchAreas = [];
    ctx.fillStyle = "#14141b";
    ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
    renderTopBar("PARTS SHOP");

    const cats = ["ENGINE", "EXHAUST", "INTAKE", "CHASSIS", "NOS"];
    cats.forEach((c, idx) => {
        drawButton(c, 40 + idx * 175, 95, 160, 48, shopCategory === c ? "#ff9900" : "#2c2c38", "#ffffff", () => {
            shopCategory = c;
            shopScroll = 0;
        });
    });

    const bike = player.bikes[player.selectedBike];
    const items = SHOP_PARTS.filter(p => p.cat === shopCategory);
    items.forEach((item, idx) => {
        const y = 175 + idx * 110;
        const equipped = bike.equipped[item.cat] && bike.equipped[item.cat].id === item.id;
        ctx.fillStyle = "#1e1e28";
        ctx.fillRect(40, y, 880, 92);
        ctx.strokeStyle = equipped ? "#55ff55" : "#444458";
        ctx.strokeRect(40, y, 880, 92);

        drawPixelText(item.name, 65, y + 36, 24, equipped ? "#55ff55" : "#ffffff");
        let desc = [];
        if (item.hp) desc.push(`+${item.hp} HP`);
        if (item.weight) desc.push(`${item.weight > 0 ? "+" : ""}${item.weight}kg`);
        if (item.grip) desc.push(`+${item.grip} Grip`);
        if (item.maxRpm) desc.push(`+${item.maxRpm} RPM`);
        if (item.nosBonus) desc.push(`+${item.nosBonus} NOS Thrust`);
        drawPixelText(desc.join("  |  "), 65, y + 68, 18, "#36dfdf");

        if (equipped) {
            drawButton("EQUIPPED", 720, y + 20, 170, 52, "#226633", "#ffffff", () => {});
        } else {
            drawButton(`BUY $${item.price.toLocaleString()}`, 700, y + 20, 190, 52, "#2288ff", "#ffffff", () => {
                if (player.cash >= item.price) {
                    player.cash -= item.price;
                    bike.equipped[item.cat] = item;
                    saveGame();
                    showToast(`Installed ${item.name}!`);
                } else {
                    showToast("Not enough cash!");
                }
            });
        }
    });

    // Show preview bike on right
    const st = getBikeStats(bike);
    drawPixelText(bike.name, 1100, 210, 24, "#ffcc33", "center");
    drawPixelBike(bike, 1090, 290, 1.5, 0, false, null);
    drawPixelText(`HP: ${st.hp}  |  WT: ${st.weight}kg`, 1100, 380, 18, "#55ff55", "center");
    drawPixelText(`GRIP: ${st.grip}`, 1100, 410, 18, "#36dfdf", "center");
}

function renderTune() {
    touchAreas = [];
    ctx.fillStyle = "#14141b";
    ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
    renderTopBar("SPROCKET & ECU TUNE");

    const bike = player.bikes[player.selectedBike];
    const t = bike.tune;
    const st = getBikeStats(bike);
    const ratio = (t.rearSprocket / t.frontSprocket).toFixed(2);

    ctx.fillStyle = "#1e1e28";
    ctx.fillRect(60, 110, 680, 520);
    ctx.strokeStyle = "#444458";
    ctx.strokeRect(60, 110, 680, 520);

    const rows = [
        { label: `FRONT SPROCKET: ${t.frontSprocket}T`, dec: () => t.frontSprocket = Math.max(12, t.frontSprocket - 1), inc: () => t.frontSprocket = Math.min(18, t.frontSprocket + 1) },
        { label: `REAR SPROCKET: ${t.rearSprocket}T`, dec: () => t.rearSprocket = Math.max(30, t.rearSprocket - 1), inc: () => t.rearSprocket = Math.min(52, t.rearSprocket + 1) },
        { label: `ECU LAUNCH RPM: ${t.launchRpm}`, dec: () => t.launchRpm = Math.max(5000, t.launchRpm - 500), inc: () => t.launchRpm = Math.min(st.maxRpm - 500, t.launchRpm + 500) },
        { label: `PEAK SHIFT RPM: ${t.shiftRpm}`, dec: () => t.shiftRpm = Math.max(7000, t.shiftRpm - 500), inc: () => t.shiftRpm = Math.min(st.maxRpm, t.shiftRpm + 500) }
    ];

    rows.forEach((r, idx) => {
        const y = 160 + idx * 110;
        drawPixelText(r.label, 95, y + 36, 22, "#ffffff");
        drawButton("-", 480, y, 80, 56, "#aa3333", "#ffffff", () => { r.dec(); saveGame(); });
        drawButton("+", 590, y, 80, 56, "#22b544", "#ffffff", () => { r.inc(); saveGame(); });
    });

    // Live ratio card
    ctx.fillStyle = "#1e1e28";
    ctx.fillRect(790, 110, 430, 320);
    ctx.strokeStyle = "#ffcc33";
    ctx.strokeRect(790, 110, 430, 320);
    drawPixelText(`FINAL RATIO: ${ratio}`, 1005, 165, 26, "#ffcc33", "center");
    drawPixelText(ratio > 2.6 ? "SETUP: QUICK LAUNCH" : "SETUP: HIGH TOP SPEED", 1005, 210, 18, "#36dfdf", "center");
    drawPixelBike(bike, 1005, 310, 1.5, 0, false, null);

    drawButton("TEST ON STRIP", 790, 480, 430, 80, "#22b544", "#ffffff", startRacePrep);
}

function rollCrate() {
    if (player.crates <= 0 || crateSpinning) return;
    crateSpinning = true;
    rolledItem = null;
    player.crates--;

    setTimeout(() => {
        crateSpinning = false;
        const rand = Math.random() * 100;
        if (rand < 4) rolledItem = CRATE_LOOT[Math.floor(Math.random() * 2)];
        else if (rand < 15) rolledItem = CRATE_LOOT[2 + Math.floor(Math.random() * 2)];
        else if (rand < 40) rolledItem = CRATE_LOOT[4 + Math.floor(Math.random() * 2)];
        else rolledItem = CRATE_LOOT[6 + Math.floor(Math.random() * 2)];

        const bike = player.bikes[player.selectedBike];
        bike.equipped[rolledItem.cat] = rolledItem;
        player.inventory.push(rolledItem);
        saveGame();
        showToast(`Auto-equipped ${rolledItem.name}!`);
    }, 1100);
}

function renderCrates() {
    touchAreas = [];
    ctx.fillStyle = "#121217";
    ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
    renderTopBar("MYSTERY CRATES");

    ctx.fillStyle = "#1c1c24";
    ctx.fillRect(V_WIDTH / 2 - 240, 150, 480, 290);
    ctx.strokeStyle = "#ffb822";
    ctx.strokeRect(V_WIDTH / 2 - 240, 150, 480, 290);

    if (crateSpinning) {
        drawPixelText("ROLLING CRATE...", V_WIDTH / 2, 300, 30, "#ffdd55", "center");
    } else if (rolledItem) {
        drawPixelText("YOU WON (EQUIPPED!):", V_WIDTH / 2, 200, 18, "#888888", "center");
        drawPixelText(rolledItem.name, V_WIDTH / 2, 265, 28, rolledItem.color, "center");
        drawPixelText(rolledItem.rarity, V_WIDTH / 2, 315, 22, rolledItem.color, "center");
        drawPixelText(`+${rolledItem.hp || 0} HP | ${rolledItem.weight || 0}kg | +${rolledItem.grip || 0} Grip`, V_WIDTH / 2, 365, 18, "#55ff55", "center");
    } else {
        drawPixelText("MYSTERY BOX", V_WIDTH / 2, 260, 34, "#ffb822", "center");
        drawPixelText("4% Super Rare | 11% Epic | 25% Rare | 60% Common", V_WIDTH / 2, 320, 15, "#cccccc", "center");
    }

    if (!crateSpinning && player.crates > 0) {
        drawButton(`OPEN CRATE (${player.crates})`, V_WIDTH / 2 - 140, 480, 280, 68, "#ff9900", "#ffffff", rollCrate);
    }
    drawButton("BACK TO GARAGE", V_WIDTH / 2 - 140, 575, 280, 52, "#44444e", "#ffffff", () => {
        currentScreen = "GARAGE";
        rolledItem = null;
    });
}

function startRacePrep() {
    currentScreen = "DRAG_RACE";
    race = {
        state: "STAGING",
        timer: 0,
        countdown: 0,
        finishTime: "0.000",
        speed: 0,
        distance: 0,
        rpm: 1000,
        gear: 0,
        clutch: false,
        nosActive: false,
        nosRemaining: 100,
        tucking: false,
        wheelieAngle: 0,
        opponentDist: 0,
        treeLights: [0, 0, 0, 0],
        scrollX: 0
    };
}

function renderRace() {
    touchAreas = [];
    const bike = player.bikes[player.selectedBike];
    const st = getBikeStats(bike);
    const ratio = bike.tune.rearSprocket / bike.tune.frontSprocket;

    // Sky & parallax buildings
    ctx.fillStyle = "#222938";
    ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT * 0.5);
    ctx.fillStyle = "#181d28";
    for (let i = 0; i < 10; i++) {
        const bx = ((i * 180 - race.scrollX * 0.35) % (V_WIDTH + 180) + (V_WIDTH + 180)) % (V_WIDTH + 180) - 180;
        ctx.fillRect(bx, V_HEIGHT * 0.32 + (i % 3) * 18, 120, V_HEIGHT * 0.18);
    }

    // Track surface
    ctx.fillStyle = "#15151b";
    ctx.fillRect(0, V_HEIGHT * 0.5, V_WIDTH, V_HEIGHT * 0.36);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, V_HEIGHT * 0.52, V_WIDTH, 4);
    ctx.fillRect(0, V_HEIGHT * 0.72, V_WIDTH, 4);

    // Scrolling center dashed line
    for (let i = 0; i < 14; i++) {
        const lx = ((i * 140 - race.scrollX) % (V_WIDTH + 140) + (V_WIDTH + 140)) % (V_WIDTH + 140) - 140;
        ctx.fillRect(lx, V_HEIGHT * 0.62, 65, 5);
    }

    // Christmas Tree
    ctx.fillStyle = "#111116";
    ctx.fillRect(V_WIDTH / 2 - 26, 24, 52, 148);
    const colors = ["#ffaa00", "#ffaa00", "#ffaa00", "#00ff33"];
    for (let i = 0; i < 4; i++) {
        ctx.fillStyle = race.treeLights[i] ? colors[i] : "#222228";
        ctx.beginPath();
        ctx.arc(V_WIDTH / 2, 44 + i * 35, 11, 0, Math.PI * 2);
        ctx.fill();
    }

    // Player & Opponent Pixel Bikes
    const bikeX = 220;
    const oppDelta = (race.opponentDist - race.distance) * 8;
    const oppBike = player.bikes[(player.selectedBike + 1) % player.bikes.length];
    drawPixelBike(oppBike, bikeX + oppDelta, V_HEIGHT * 0.66, 1.35, 0, race.state === "RACING", true);
    drawPixelBike(bike, bikeX, V_HEIGHT * 0.56, 1.5, race.wheelieAngle, race.nosActive || (race.state === "RACING" && race.rpm > st.maxRpm * 0.75), race.tucking);

    // Dashboard HUD
    ctx.fillStyle = "#111116";
    ctx.fillRect(25, 22, 275, 130);
    ctx.strokeStyle = "#333344";
    ctx.strokeRect(25, 22, 275, 130);
    drawPixelText(`${Math.floor(race.speed)} MPH`, 42, 64, 32, "#00ff66");
    drawPixelText(`GEAR: ${race.gear === 0 ? "N" : race.gear}`, 42, 108, 22, "#ffffff");
    drawPixelText(`RPM: ${Math.floor(race.rpm)}`, 42, 135, 16, "#ffaa00");
    ctx.fillStyle = "#222228";
    ctx.fillRect(42, 74, 240, 10);
    ctx.fillStyle = race.rpm > bike.tune.shiftRpm ? "#ff2222" : "#00ff66";
    ctx.fillRect(42, 74, Math.min(1, race.rpm / st.maxRpm) * 240, 10);

    // Controls
    drawButton("CLUTCH", 60, 520, 170, 95, race.clutch ? "#ff3333" : "#33333d", "#ffffff", () => race.clutch = !race.clutch);
    drawButton(race.tucking ? "TUCKED" : "TUCK", 250, 520, 150, 95, race.tucking ? "#ffaa00" : "#33333d", "#ffffff", () => race.tucking = !race.tucking);
    drawButton(`NOS (${Math.floor(race.nosRemaining)}%)`, 420, 520, 180, 95, race.nosActive ? "#00ffff" : "#0088aa", "#ffffff", () => {
        if (race.nosRemaining > 0) race.nosActive = !race.nosActive;
    });
    drawButton("SHIFT UP", 1010, 480, 210, 78, "#22b544", "#ffffff", () => {
        if (race.gear < 6) {
            race.gear++;
            race.rpm = Math.max(2800, race.rpm * 0.72);
        }
    });
    drawButton("SHIFT DOWN", 1010, 570, 210, 78, "#aa2222", "#ffffff", () => {
        if (race.gear > 0) {
            race.gear--;
            race.rpm = Math.min(st.maxRpm, race.rpm * 1.25);
        }
    });

    if (race.state === "STAGING") {
        drawButton("STAGE / GO", V_WIDTH / 2 - 110, 240, 220, 62, "#22b544", "#ffffff", () => {
            race.state = "TREE";
            race.countdown = Date.now();
        });
    } else if (race.state === "TREE") {
        const elapsed = (Date.now() - race.countdown) / 1000;
        if (elapsed > 0.8) race.treeLights[0] = 1;
        if (elapsed > 1.6) race.treeLights[1] = 1;
        if (elapsed > 2.4) race.treeLights[2] = 1;
        if (elapsed > 3.2) {
            race.treeLights[3] = 1;
            race.state = "RACING";
            race.gear = 1;
            race.rpm = bike.tune.launchRpm;
            race.timer = Date.now();
        }
    } else if (race.state === "RACING") {
        const dt = 1 / 60;
        if (race.gear > 0) {
            const pwrToWeight = st.hp / st.weight;
            const aeroBonus = race.tucking ? 1.12 : 1.0;
            const gearFactor = (ratio / 2.5) / (race.gear * 0.95);
            let accel = pwrToWeight * gearFactor * aeroBonus * 42 * (race.clutch ? 0.25 : 1.0);

            if (race.nosActive && race.nosRemaining > 0) {
                accel += st.nosBonus * 1.1;
                race.nosRemaining = Math.max(0, race.nosRemaining - 0.85);
            } else {
                race.nosActive = false;
            }

            race.speed += accel * dt;
            race.rpm = Math.min(st.maxRpm, 1800 + race.speed * (240 / Math.max(1, race.gear)) * (ratio / 2.5));

            // Wheelie physics reduced by extended swingarm
            if (race.gear === 1 && race.speed < 48 && !race.clutch) {
                race.wheelieAngle = Math.min(28, race.wheelieAngle + (1.6 * (1 - st.wheelieResist)));
            } else {
                race.wheelieAngle = Math.max(0, race.wheelieAngle - 1.2);
            }
        }
        race.distance += (race.speed * 0.44704) * dt;
        race.scrollX += race.speed * 0.55;
        race.opponentDist += 42 * dt;

        drawPixelText(`${Math.floor(race.distance)}m / 402m`, V_WIDTH / 2, 210, 24, "#ffffff", "center");

        if (race.distance >= 402.3) {
            race.state = "FINISHED";
            const etNum = (Date.now() - race.timer) / 1000;
            race.finishTime = etNum.toFixed(3);
            const won = race.distance >= race.opponentDist;
            if (etNum < bike.bestEt) bike.bestEt = etNum;
            const prize = won ? 12000 : 4000;
            player.cash += prize;
            if (won) player.crates += 1;
            saveGame();
        }
    } else if (race.state === "FINISHED") {
        const won = race.distance >= race.opponentDist;
        ctx.fillStyle = "rgba(0,0,0,0.85)";
        ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
        drawPixelText(won ? "VICTORY!" : "FINISH!", V_WIDTH / 2, 180, 50, won ? "#00ff66" : "#ffcc33", "center");
        drawPixelText(`1/4 MILE ET: ${race.finishTime}s`, V_WIDTH / 2, 255, 28, "#ffffff", "center");
        drawPixelText(`TOP SPEED: ${Math.floor(race.speed)} MPH`, V_WIDTH / 2, 305, 24, "#ffcc00", "center");
        drawPixelText(won ? "+$12,000 CASH  &  +1 CRATE!" : "+$4,000 CASH", V_WIDTH / 2, 355, 24, "#55ff55", "center");
        drawButton("RETURN TO GARAGE", V_WIDTH / 2 - 160, 440, 320, 68, "#2288ff", "#ffffff", () => currentScreen = "GARAGE");
    }
}

function handlePointer(clientX, clientY) {
    const tx = clientX / scaleX;
    const ty = clientY / scaleY;
    for (let i = touchAreas.length - 1; i >= 0; i--) {
        const area = touchAreas[i];
        if (tx >= area.x && tx <= area.x + area.w && ty >= area.y && ty <= area.y + area.h) {
            area.callback();
            break;
        }
    }
}

window.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    if (touch) handlePointer(touch.clientX, touch.clientY);
}, { passive: false });

window.addEventListener('mousedown', (e) => handlePointer(e.clientX, e.clientY));

function loop() {
    ctx.clearRect(0, 0, V_WIDTH, V_HEIGHT);
    if (currentScreen === "GARAGE") renderGarage();
    else if (currentScreen === "SHOP") renderShop();
    else if (currentScreen === "TUNE") renderTune();
    else if (currentScreen === "CRATES") renderCrates();
    else if (currentScreen === "DRAG_RACE") renderRace();

    if (statusTimer > 0) {
        statusTimer--;
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(V_WIDTH / 2 - 240, 650, 480, 44);
        drawPixelText(statusMessage, V_WIDTH / 2, 678, 18, "#ffdd55", "center");
    }
    requestAnimationFrame(loop);
}
loop();
