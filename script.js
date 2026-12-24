// JavaScript source code
function playRealisticFireworkSound(delay = 0) {
    if (!soundOn || vol <= 0.01) return;
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime + delay;
    const master = vol * 0.45;

    // 1. დაბალი აფეთქების ბასი ("ბუუუმ")
    const boomOsc = audioCtx.createOscillator();
    const boomGain = audioCtx.createGain();
    boomOsc.type = "triangle";
    boomOsc.frequency.setValueAtTime(140, now);
    boomOsc.frequency.exponentialRampToValueAtTime(32, now + 0.35);
    boomGain.gain.setValueAtTime(master * 0.9, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    boomOsc.connect(boomGain);
    boomGain.connect(audioCtx.destination);
    boomOsc.start(now);
    boomOsc.stop(now + 0.46);

    // 2. აფეთქების შიშინი და კუდი
    const len = Math.floor(audioCtx.sampleRate * 0.95);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buf;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.85);

    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(master * 0.65, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioCtx.destination);
    noise.start(now);

    // 3. წვრილი ნაპერწკლების ტკაცუნი (crackles)
    for (let i = 0; i < 6; i++) {
        const t = now + 0.12 + Math.random() * 0.42;
        const cLen = Math.floor(audioCtx.sampleRate * 0.035);
        const cBuf = audioCtx.createBuffer(1, cLen, audioCtx.sampleRate);
        const cCh = cBuf.getChannelData(0);
        for (let j = 0; j < cLen; j++) {
            cCh[j] = (Math.random() * 2 - 1) * Math.exp(-j / (cLen * 0.2));
        }
        const cSrc = audioCtx.createBufferSource();
        cSrc.buffer = cBuf;
        const cFilter = audioCtx.createBiquadFilter();
        cFilter.type = "highpass";
        cFilter.frequency.setValueAtTime(2400, t);
        const cGain = audioCtx.createGain();
        cGain.gain.setValueAtTime(master * 0.25, t);
        cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
        cSrc.connect(cFilter);
        cFilter.connect(cGain);
        cGain.connect(audioCtx.destination);
        cSrc.start(t);
    }
}

const canvas = document.getElementById("fx-canvas");
const ctx = canvas.getContext("2d");

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

const snow = Array.from({ length: 45 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: 1.5 + Math.random() * 2.5,
    vy: 0.5 + Math.random() * 1.1,
    vx: -0.3 + Math.random() * 0.6,
    a: 0.35 + Math.random() * 0.45
}));

const rockets = [];
const sparks = [];
const palettes = [
    ["#ffd166", "#fff3b0", "#ff9f1c"], // ოქროსფერი
    ["#ff595e", "#ff99c8", "#fff0f3"], // წითელ-ვარდისფერი
    ["#6ec6ff", "#caf0f8", "#ffffff"], // ლურჯ-თეთრი
    ["#8ac926", "#e9ff70", "#ffffff"]  // მწვანე-ლიმონისფერი
];

function explode(x, y) {
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const count = 95 + Math.floor(Math.random() * 35);

    for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
        const speed = 1.6 + Math.random() * 6.8;
        const color = palette[Math.floor(Math.random() * palette.length)];

        sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            trail: [],
            life: 1,
            decay: 0.009 + Math.random() * 0.011,
            size: 1.8 + Math.random() * 2.2,
            color,
            twinkle: Math.random() > 0.55
        });
    }
    playRealisticFireworkSound(0);
}

function launchRocket(targetX, targetY) {
    const startX = targetX + (Math.random() - 0.5) * 140;
    const startY = canvas.height + 10;
    const frames = 28 + Math.floor(Math.random() * 14);
    rockets.push({
        x: startX,
        y: startY,
        vx: (targetX - startX) / frames,
        vy: (targetY - startY) / frames,
        framesLeft: frames,
        trail: [],
        color: "#ffd166"
    });
}

const launchBtn = document.getElementById("launchFireworksBtn");
launchBtn.addEventListener("click", () => {
    const w = canvas.width;
    const h = canvas.height;
    // 5 თანმიმდევრული რეალისტური რაკეტა
    launchRocket(w * 0.5, h * 0.28);
    setTimeout(() => launchRocket(w * 0.32, h * 0.34), 220);
    setTimeout(() => launchRocket(w * 0.68, h * 0.30), 420);
    setTimeout(() => launchRocket(w * 0.42, h * 0.22), 700);
    setTimeout(() => launchRocket(w * 0.58, h * 0.25), 950);
});

function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // თოვლი
    for (const f of snow) {
        f.x += f.vx;
        f.y += f.vy;
        if (f.y > canvas.height + 10) {
            f.y = -10;
            f.x = Math.random() * canvas.width;
        }
        if (f.x > canvas.width + 10) f.x = -10;
        if (f.x < -10) f.x = canvas.width + 10;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, " + f.a + ")";
        ctx.fill();
    }

    // მფრინავი რაკეტები
    for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft--;

        ctx.save();
        ctx.strokeStyle = "rgba(255, 220, 130, 0.7)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        r.trail.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#fff8dc";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#ffd166";
        ctx.fill();
        ctx.restore();

        if (r.framesLeft <= 0) {
            explode(r.x, r.y);
            rockets.splice(i, 1);
        }
    }

    // აფეთქების ნაპერწკლები გრძელი კუდითა და ციმციმით
    for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 6) p.trail.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.vy += 0.085; // გრავიტაცია (ჩამოცვენის ეფექტი)
        p.life -= p.decay;

        if (p.life <= 0) {
            sparks.splice(i, 1);
            continue;
        }

        const flicker = p.twinkle ? (0.4 + Math.random() * 0.6) : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life * flicker);

        // კუდი (trail)
        if (p.trail.length > 1) {
            ctx.beginPath();
            p.trail.forEach((pt, idx) => {
                if (idx === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            });
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size * 0.9;
            ctx.lineCap = "round";
            ctx.stroke();
        }

        // ნაპერწკლის თავი
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 14;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.restore();
    }

    requestAnimationFrame(loop);
}
loop();