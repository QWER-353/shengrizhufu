// effects.js — extracted from shengri.html
(function () {
    'use strict';

    const particleContainer = document.getElementById('particle-container');
    const starsContainer = document.getElementById('stars-container');

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Confetti canvas setup
    const confettiCanvas = document.getElementById('confetti-canvas');
    const confettiCtx = confettiCanvas.getContext && confettiCanvas.getContext('2d');
    let confettiParticles = [];
    let confettiRunning = false;

    function runConfettiLoop(){
        if (!confettiCtx || !confettiCanvas) return;
        confettiRunning = true;
        // ensure canvas sized for DPR
        function resizeConfetti(){
            const dpr = window.devicePixelRatio || 1;
            confettiCanvas.width = Math.floor((confettiCanvas.clientWidth || window.innerWidth) * dpr);
            confettiCanvas.height = Math.floor((confettiCanvas.clientHeight || window.innerHeight) * dpr);
            confettiCtx.setTransform(dpr,0,0,dpr,0,0);
        }
        resizeConfetti(); window.addEventListener('resize', resizeConfetti);

        function step(){
            const w = confettiCanvas.width / (window.devicePixelRatio || 1) || confettiCanvas.clientWidth;
            const h = confettiCanvas.height / (window.devicePixelRatio || 1) || confettiCanvas.clientHeight;
            confettiCtx.globalCompositeOperation = 'source-over';
            confettiCtx.clearRect(0,0,w,h);
            for (let i = confettiParticles.length - 1; i >= 0; i--) {
                const p = confettiParticles[i];
                if (p.type === 'rocket'){
                    p.vy += 0.03;
                    p.x += p.vx; p.y += p.vy;
                    p.life -= 1;
                    confettiCtx.save();
                    confettiCtx.fillStyle = p.color;
                    confettiCtx.beginPath();
                    confettiCtx.arc(p.x, p.y, 3, 0, Math.PI*2);
                    confettiCtx.fill();
                    confettiCtx.restore();
                    if (p.vy > -0.6 || p.life < 20) {
                        const sparks = 18 + Math.floor(Math.random()*24);
                        for (let s=0;s<sparks;s++){
                            const ang = Math.random()*Math.PI*2;
                            const spd = 1 + Math.random()*4;
                            confettiParticles.push({
                                type: 'spark',
                                x: p.x, y: p.y,
                                vx: Math.cos(ang)*spd, vy: Math.sin(ang)*spd,
                                life: 40 + Math.floor(Math.random()*60),
                                size: 2 + Math.random()*3,
                                color: ['#fff7c2','#ffd166','#ff6b8b','#a855f7','#ff9fb1'][Math.floor(Math.random()*5)],
                                glow: 8 + Math.random()*12
                            });
                        }
                        confettiParticles.splice(i,1);
                        continue;
                    }
                    if (p.y > h + 30 || p.life <= 0) confettiParticles.splice(i,1);
                    continue;
                }
                if (p.type === 'spark'){
                    p.vy += 0.06;
                    p.vx *= 0.99; p.vy *= 0.99;
                    p.x += p.vx; p.y += p.vy; p.life -= 1;
                    confettiCtx.save();
                    confettiCtx.globalCompositeOperation = 'lighter';
                    confettiCtx.shadowBlur = p.glow || 8;
                    confettiCtx.shadowColor = p.color;
                    confettiCtx.fillStyle = p.color;
                    confettiCtx.beginPath();
                    confettiCtx.arc(p.x, p.y, p.size, 0, Math.PI*2);
                    confettiCtx.fill();
                    confettiCtx.restore();
                    if (p.life <= 0 || p.y > h + 50) confettiParticles.splice(i,1);
                    continue;
                }
                p.vy += 0.18;
                p.x += p.vx; p.y += p.vy; p.rot += p.vr;
                p.life -= 1;
                confettiCtx.save();
                confettiCtx.translate(p.x, p.y);
                confettiCtx.rotate(p.rot || 0);
                confettiCtx.fillStyle = p.color;
                confettiCtx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.6);
                confettiCtx.restore();
                if (p.life <= 0 || p.y > h + 50) confettiParticles.splice(i,1);
            }
            if (confettiParticles.length > 0) requestAnimationFrame(step); else confettiRunning = false;
        }
        requestAnimationFrame(step);
    }

    function launchConfetti(cx = window.innerWidth/2, cy = window.innerHeight/3, count = 24){
        try{
            const colors = ['#ff6b8b','#ffd166','#a855f7','#3b82f6','#fff'];
            const rect = confettiCanvas.getBoundingClientRect ? confettiCanvas.getBoundingClientRect() : { left:0, top:0 };
            for (let i=0;i<count;i++){
                confettiParticles.push({
                    x: (cx - rect.left) + (Math.random()-0.5)*80,
                    y: (cy - rect.top) + (Math.random()-0.5)*40,
                    vx: (Math.random()-0.5)*8,
                    vy: -2 - Math.random()*6,
                    vr: (Math.random()-0.5)*0.3,
                    rot: Math.random()*6,
                    size: 6 + Math.random()*10,
                    color: colors[Math.floor(Math.random()*colors.length)],
                    life: 80 + Math.floor(Math.random()*80)
                });
            }
            if (!confettiRunning) runConfettiLoop();
        }catch(e){/* ignore */}
    }
    
    // Firework launcher: spawns a rocket that will explode into sparks
    function launchFirework(cx = window.innerWidth/2, cy = window.innerHeight, intensity = 1){
        try{
            const rect = confettiCanvas.getBoundingClientRect ? confettiCanvas.getBoundingClientRect() : { left:0, top:0 };
            confettiParticles.push({
                type: 'rocket',
                x: (cx - rect.left),
                y: (cy || window.innerHeight) - (rect.top || 0),
                vx: (Math.random()-0.5)*1.2,
                vy: -6 - Math.random()*3 - intensity*2,
                life: 120 + Math.floor(Math.random()*60),
                color: '#fff'
            });
            if (!confettiRunning) runConfettiLoop();
        }catch(e){}
    }
    (function mainParticles(){
        const canvas = document.getElementById('main-particles');
        if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext('2d');
        let width = 0, height = 0, dpr = window.devicePixelRatio || 1;
        function resize(){
            dpr = window.devicePixelRatio || 1;
            width = canvas.clientWidth = window.innerWidth;
            height = canvas.clientHeight = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr,0,0,dpr,0,0);
        }
        resize(); window.addEventListener('resize', resize);

        const layers = [ { count: 60, size: [1,3], speed: [0.2,0.6], color: 'rgba(255,255,255,0.08)' },
                         { count: 28, size: [2,6], speed: [0.4,1.2], color: 'rgba(255,107,139,0.12)' },
                         { count: 18, size: [3,10], speed: [0.6,1.8], color: 'rgba(168,85,247,0.10)' } ];

        const particles = [];
        function initParticles(){
            particles.length = 0;
            layers.forEach((layer, li) => {
                for (let i=0;i<layer.count;i++){
                    const size = layer.size[0] + Math.random()*(layer.size[1]-layer.size[0]);
                    particles.push({
                        x: Math.random()*width,
                        y: Math.random()*height,
                        vx: (Math.random()-0.5)*layer.speed[1],
                        vy: -Math.random()*layer.speed[1],
                        baseSize: size,
                        size: size,
                        color: layer.color,
                        layer: li,
                        pulse: 0
                    });
                }
            });
        }
        initParticles();

        const mouse = { x: -9999, y: -9999, vx:0, vy:0 };
        window.addEventListener('mousemove', (e)=>{ mouse.x = e.clientX; mouse.y = e.clientY; });
        window.addEventListener('mouseleave', ()=>{ mouse.x = -9999; mouse.y = -9999; });

        // Trail: instead of clearing fully, draw translucent rect to fade previous frame
        const fadeAlpha = 0.12;

        function particlePulse(strength = 1) {
            // apply outward impulse and size boost
            const cx = width/2, cy = height/3;
            for (let p of particles){
                const dx = p.x - cx, dy = p.y - cy;
                const dist = Math.sqrt(dx*dx + dy*dy) + 20;
                const f = (1 / dist) * 80 * strength * (1 + p.layer*0.3);
                p.vx += (dx/dist) * f * (0.2 + Math.random()*0.6);
                p.vy += (dy/dist) * f * (0.2 + Math.random()*0.6);
                p.pulse = 1.0 + Math.random()*0.6 * strength;
            }
        }

        // register beat callback so music can trigger pulses
        try { if (window && window.__shengriEffects) window.__shengriEffects.onBeat = particlePulse; } catch(e){}
        // also assign local callback variable
        try { beatCallback = particlePulse; } catch(e){}

        function step(){
            // fade previous frame for trail effect
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = `rgba(10,10,10,${fadeAlpha})`;
            ctx.fillRect(0,0,width,height);
            for (let p of particles){
                // interaction
                const dx = mouse.x - p.x, dy = mouse.y - p.y;
                const dist = Math.sqrt(dx*dx+dy*dy);
                if (dist < 120){
                    const f = (120 - dist)/120;
                    p.vx -= (dx/dist) * 0.08 * f;
                    p.vy -= (dy/dist) * 0.08 * f;
                }
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.992; p.vy *= 0.992;
                // gentle upward float
                p.y -= 0.18 * (p.layer+1);

                if (p.y < -30) { p.y = height + 30; p.x = Math.random()*width; }
                if (p.x < -50) p.x = width + 50; if (p.x > width + 50) p.x = -50;

                // pulse decay
                if (p.pulse > 0) { p.pulse -= 0.02; }
                const drawSize = p.size * (1 + Math.max(0, p.pulse || 0));

                // glow
                ctx.save();
                ctx.shadowBlur = Math.max(6, drawSize*2);
                ctx.shadowColor = p.color;
                ctx.beginPath();
                ctx.fillStyle = p.color;
                ctx.globalAlpha = 0.9 - (p.layer*0.18);
                ctx.arc(p.x, p.y, drawSize, 0, Math.PI*2);
                ctx.fill();
                ctx.restore();
            }
            ctx.globalAlpha = 1;
            requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    })();

    // 气球生成（简单）
    const balloonContainer = document.getElementById('balloon-container');
    function spawnBalloons(count = 6) {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const colorsLocal = ['#ff6b8b', '#ffd166', '#a855f7', '#3b82f6', '#ff9fb1'];
        for (let i = 0; i < count; i++) {
            const b = document.createElement('div');
            b.className = 'balloon';
            const left = Math.random() * 85 + 5;
            const delay = Math.random() * 0.6;
            const duration = 6 + Math.random() * 6;
            b.style.left = left + '%';
            b.style.background = colorsLocal[i % colorsLocal.length];
            b.style.animationDuration = duration + 's';
            b.style.animationDelay = delay + 's';
            balloonContainer.appendChild(b);
            // 自动移除以免堆积
            setTimeout(() => {
                if (b && b.parentNode) b.parentNode.removeChild(b);
            }, (duration + delay) * 1000 + 2000);
        }
    }

    // 音效：WebAudio 简单庆祝短乐段（合成，无需外部资源）
    let audioCtx = null;
    let soundEnabled = true;
    let musicEnabled = false;
    const soundToggle = document.getElementById('sound-toggle');
    const musicToggle = document.getElementById('music-toggle');
    // 从 localStorage 读取偏好
    try { const saved = localStorage.getItem('shengri_sound'); if (saved !== null) soundEnabled = saved === '1'; } catch(e){}
    if (soundToggle) soundToggle.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    // Ensure AudioContext is resumed (required by browsers) before running audio code
    function readyAudio(fn){
        try{
            initAudio();
            if (!audioCtx) return;
            if (audioCtx.state === 'suspended'){
                // try resume on a user gesture or programmatic resume
                audioCtx.resume().then(()=>{ try{ fn(); }catch(e){} dismissAudioPrompt(); }).catch(()=>{});
            } else {
                try{ fn(); }catch(e){}
                try{ dismissAudioPrompt(); }catch(e){}
            }
        }catch(e){}
    }

    // Small UI prompt to ask user to enable audio (will be removed after first resume)
    let audioPromptEl = null;
    function showAudioPrompt(){
        try{
            if (audioPromptEl) return;
            audioPromptEl = document.createElement('div');
            audioPromptEl.id = 'audio-prompt';
            audioPromptEl.textContent = '请点击以启用音频';
            audioPromptEl.style.cssText = 'position:fixed;right:18px;bottom:18px;padding:10px 14px;background:rgba(0,0,0,0.75);color:#fff;border-radius:10px;font-size:13px;z-index:99999;pointer-events:none;opacity:0.96;';
            document.body.appendChild(audioPromptEl);
        }catch(e){}
    }
    function dismissAudioPrompt(){
        try{
            if (!audioPromptEl) return;
            if (audioPromptEl.parentNode) audioPromptEl.parentNode.removeChild(audioPromptEl);
            audioPromptEl = null;
        }catch(e){}
    }

    // 背景氛围音乐（合成 pad + 和弦进行 + 可循环）
    let padNodes = null;
    let padLoop = null;
    // beat 回调（由粒子引擎注册）
    let beatCallback = null;
    // 音量（0.0 - 1.0），从 localStorage 加载
    let musicVolume = 0.5;
    try { const mv = localStorage.getItem('shengri_music_volume'); if (mv !== null) musicVolume = Math.min(1, Math.max(0, parseFloat(mv))); } catch(e){}
    const masterGain = (function(){
        let mg = null;
        return function(){
            if (!mg && audioCtx) { mg = audioCtx.createGain(); mg.gain.value = musicVolume; mg.connect(audioCtx.destination); }
            return mg;
        };
    })();

    // Background melody loop (Happy Birthday style) — uses masterGain for volume control
    let melodyInterval = null;
    function playMelodyNow(){
        if (!musicEnabled) return;
        readyAudio(() => {
            const mg = masterGain(); if (!mg) return;
            const now = audioCtx.currentTime + 0.02;
            const osc = audioCtx.createOscillator(); const g = audioCtx.createGain();
            osc.type = 'sine'; osc.connect(g); g.connect(mg);
            const seq = [660,660, 740,660, 880, 740, 660,660, 740,660, 990, 880];
            let t = 0;
            seq.forEach((f,i)=>{
                osc.frequency.setValueAtTime(f, now + t);
                g.gain.setValueAtTime(0.0001, now + t);
                g.gain.linearRampToValueAtTime(0.06, now + t + 0.01);
                g.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.28);
                t += 0.28;
            });
            osc.start(now); osc.stop(now + t + 0.05);
        });
    }
    function startHappyLoop(){
        if (melodyInterval) return;
        playMelodyNow();
        melodyInterval = setInterval(playMelodyNow, 9000);
    }
    function stopHappyLoop(){ if (melodyInterval) { clearInterval(melodyInterval); melodyInterval = null; } }

    function createPadVoice(freq, detune=0) {
        const o = audioCtx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = detune;
        const o2 = audioCtx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = freq * 2; o2.detune.value = -6;
        const filt = audioCtx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 800;
        o.connect(filt); o2.connect(filt);
        return { o, o2, filt };
    }

    function startMusic() {
        readyAudio(() => {
            if (!audioCtx || padNodes) return;
            const now = audioCtx.currentTime;
            const mg = masterGain();
            const padGain = audioCtx.createGain(); padGain.gain.value = 0.0001;
            padGain.connect(mg);

            // 和弦进行（以 A minor 风格简化）
            const chords = [ [220, 330, 440], [196, 294, 392], [247, 330, 440], [196, 247, 330] ];
            padNodes = [];
            // 为每个和弦创建声音组
            chords.forEach((ch, idx) => {
                const voices = ch.map(f => createPadVoice(f));
                padNodes.push(voices);
            });

            // LFO 对滤波频率做轻微摆动
            const lfo = audioCtx.createOscillator(); lfo.type='sine'; lfo.frequency.value = 0.08;
            const lfoGain = audioCtx.createGain(); lfoGain.gain.value = 300;
            lfo.connect(lfoGain);

            // 启动所有振荡器（静音），它们会由循环控制增益
            padNodes.forEach(voices => {
                voices.forEach(v => { v.filt.connect(padGain); lfoGain.connect(v.filt.frequency); v.o.start(now); v.o2.start(now); });
            });
            lfo.start(now);

            // chord sequencer loop
            let chordIndex = 0;
            padLoop = setInterval(() => {
                padGain.gain.cancelScheduledValues(audioCtx.currentTime);
                padGain.gain.setValueAtTime(padGain.gain.value, audioCtx.currentTime);
                padGain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.8);
                padGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 4.5);
                chordIndex = (chordIndex + 1) % padNodes.length;
                try { if (typeof beatCallback === 'function') beatCallback(1 + Math.random()*0.6); } catch(e){}
            }, 4500);

            // fade in (reduced target for softer background)
            padGain.gain.linearRampToValueAtTime(0.06, now + 1.0);
            padNodes._padGain = padGain;
            padNodes._lfo = lfo;
            // start the gentle melody loop alongside pads
            try { startHappyLoop(); } catch(e){}
        });
    }

    function stopMusic() {
        if (!padNodes || !audioCtx) return;
        const now = audioCtx.currentTime;
        try {
            if (padNodes._padGain) padNodes._padGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
            if (padLoop) { clearInterval(padLoop); padLoop = null; }
            // stop oscillators after fade
            setTimeout(() => {
                padNodes.forEach(voices => voices.forEach(v => { try{ v.o.stop(); v.o2.stop(); }catch(e){} }));
                try{ padNodes._lfo.stop(); }catch(e){}
                padNodes = null;
            }, 1100);
        } catch(e) { padNodes = null; }
        try { stopHappyLoop(); } catch(e){}
    }

    // 简短的生日旋律（Happy Birthday）播放一次
    function playMelodyOnce() {
        if (!soundEnabled) return;
        readyAudio(() => {
            const now = audioCtx.currentTime + 0.02;
            const osc = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            osc.type = 'sine';
            osc.connect(g).connect(audioCtx.destination);
            const seq = [
                660,660, 740,660, 880, 740, // 部分化简的旋律
                660,660, 740,660, 990, 880
            ];
            let t = 0;
            seq.forEach((f,i) => {
                osc.frequency.setValueAtTime(f, now + t);
                g.gain.setValueAtTime(0.0001, now + t);
                g.gain.linearRampToValueAtTime(0.06, now + t + 0.01);
                g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.28);
                t += 0.28;
            });
            osc.start(now);
            osc.stop(now + t + 0.05);
        });
    }

    function playCelebrate() {
        if (!soundEnabled) return;
        readyAudio(() => {
            const now = audioCtx.currentTime;
            const freqs = [880, 1100, 660, 1320];
            freqs.forEach((f, i) => {
                const o = audioCtx.createOscillator();
                const g = audioCtx.createGain();
                o.type = 'sine';
                o.frequency.setValueAtTime(f, now + i * 0.08);
                g.gain.setValueAtTime(0, now + i * 0.08);
                g.gain.linearRampToValueAtTime(0.06, now + i * 0.08 + 0.02);
                g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.5);
                o.connect(g).connect(audioCtx.destination);
                o.start(now + i * 0.08);
                o.stop(now + i * 0.08 + 0.6);
            });
            const bell = audioCtx.createOscillator();
            const bellGain = audioCtx.createGain();
            bell.type = 'triangle';
            bell.frequency.setValueAtTime(1320, now + 0.02);
            bell.frequency.exponentialRampToValueAtTime(660, now + 0.7);
            bellGain.gain.setValueAtTime(0.0001, now + 0.02);
            bellGain.gain.exponentialRampToValueAtTime(0.08, now + 0.07);
            bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
            bell.connect(bellGain).connect(audioCtx.destination);
            bell.start(now + 0.02);
            bell.stop(now + 1.2);
        });
    }

    if (soundToggle) {
        soundToggle.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            soundToggle.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
            try { localStorage.setItem('shengri_sound', soundEnabled ? '1' : '0'); } catch(e){}
        });
    }
    if (musicToggle) {
        try { const savedm = localStorage.getItem('shengri_music'); if (savedm !== null) musicEnabled = savedm === '1'; } catch(e){}
        musicToggle.setAttribute('aria-pressed', musicEnabled ? 'true' : 'false');
        // show prompt so user knows audio needs enabling
        try{ showAudioPrompt(); }catch(e){}
        if (musicEnabled) {
            // defer starting until user interacts (handled below)
        }
        musicToggle.addEventListener('click', () => {
            readyAudio(() => {
                try{ dismissAudioPrompt(); }catch(e){}
                musicEnabled = !musicEnabled;
                musicToggle.setAttribute('aria-pressed', musicEnabled ? 'true' : 'false');
                try { localStorage.setItem('shengri_music', musicEnabled ? '1' : '0'); } catch(e){}
                if (musicEnabled) startMusic(); else stopMusic();
            });
        });
    }

    // On first user interaction, resume audio and auto-start background music if enabled
    (function setupFirstInteraction(){
        function onFirst(){
            try{ readyAudio(()=>{ try{ dismissAudioPrompt(); if (musicEnabled) startMusic(); }catch(e){} }); }catch(e){}
            try{ document.removeEventListener('pointerdown', onFirst); }catch(e){}
        }
        try{ document.addEventListener('pointerdown', onFirst, { passive: true }); }catch(e){ document.addEventListener('pointerdown', onFirst); }
    })();
    // 音量滑块绑定
    const volSlider = document.getElementById('music-volume');
    if (volSlider) {
        volSlider.value = Math.round(musicVolume * 100);
        volSlider.addEventListener('input', (e) => {
            const v = Math.min(100, Math.max(0, Number(e.target.value)))/100;
            musicVolume = v;
            try { localStorage.setItem('shengri_music_volume', String(v)); } catch(e){}
            const mg = masterGain();
            if (mg) mg.gain.setTargetAtTime(v, audioCtx.currentTime, 0.02);
        });
    }

    // expose small API for page scripts
    window.__shengriEffects = {
        launchConfetti,
        launchFirework,
        spawnBalloons,
        playCelebrate,
        startBackgroundMusic: function(){ try{ musicEnabled = true; startMusic(); }catch(e){} },
        stopBackgroundMusic: function(){ try{ musicEnabled = false; stopMusic(); }catch(e){} }
    };

    // Bind to page buttons (modal open handled elsewhere but we keep convenience handlers)
    const wishBtn = document.getElementById('wish-btn');
    const wishModal = document.getElementById('wish-modal');
    const closeModal = document.getElementById('close-modal');
    let lastFocused = null;

    function openModal(e) {
        lastFocused = document.activeElement;
        if (wishModal) {
            wishModal.classList.remove('hidden');
            wishModal.setAttribute('aria-hidden', 'false');
        }
        if (closeModal) closeModal.focus();
        try {
            const x = (e && e.clientX) ? e.clientX : window.innerWidth / 2;
            const y = (e && e.clientY) ? e.clientY : window.innerHeight / 3;
            launchConfetti(x, y, 28);
            spawnBalloons(6);
            playCelebrate();
            // play short melody when opening
            playMelodyOnce();
            // launch a few fireworks for extra celebration
            try{
                const ww = window.innerWidth;
                for (let i=0;i<4;i++){
                    setTimeout(()=>{
                        const rx = ww*0.15 + Math.random()*ww*0.7;
                        launchFirework(rx, window.innerHeight*0.85, 1 + Math.random()*0.8);
                    }, i*450);
                }
            }catch(e){}
        } catch (err) { /* ignore */ }
    }

    function closeModalFn() {
        if (wishModal) {
            wishModal.classList.add('hidden');
            wishModal.setAttribute('aria-hidden', 'true');
        }
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    if (wishBtn) wishBtn.addEventListener('click', openModal);
    if (closeModal) closeModal.addEventListener('click', closeModalFn);
    if (wishModal) {
        wishModal.addEventListener('click', (e) => { if (e.target === wishModal) closeModalFn(); });
    }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Esc') { if (wishModal && !wishModal.classList.contains('hidden')) closeModalFn(); } });

    // 背景飘带与散景生成，增强氛围
    function createBackgroundRibbons(count = 6) {
        const container = document.getElementById('background-decor');
        if (!container) return;
        const frag = document.createDocumentFragment();
        const colors = ['rgba(255,107,139,0.14)','rgba(168,85,247,0.12)','rgba(255,209,102,0.12)','rgba(59,130,246,0.10)'];
        for (let i=0;i<count;i++){
            const d = document.createElement('div');
            d.className = 'ribbon';
            const w = 180 + Math.random()*260;
            d.style.width = w + 'px';
            d.style.left = (Math.random()*110 - 5) + '%';
            d.style.top = (20 + Math.random()*60) + '%';
            d.style.background = `linear-gradient(90deg, ${colors[i%colors.length]}, transparent)`;
            const rot = (Math.random()*40 - 20).toFixed(2) + 'deg';
            d.style.setProperty('--r', rot);
            d.style.animationDuration = (8 + Math.random()*10) + 's';
            frag.appendChild(d);
        }
        container.appendChild(frag);
    }

    function createBackgroundBokeh(count = 8) {
        const container = document.getElementById('background-decor');
        if (!container) return;
        const frag = document.createDocumentFragment();
        for (let i=0;i<count;i++){
            const b = document.createElement('div');
            b.className = 'bokeh';
            const size = 40 + Math.random()*160;
            b.style.width = size + 'px';
            b.style.height = size + 'px';
            b.style.left = Math.random()*100 + '%';
            b.style.top = Math.random()*100 + '%';
            b.style.opacity = (0.04 + Math.random()*0.08).toFixed(3);
            b.style.animationDuration = (12 + Math.random()*20) + 's';
            frag.appendChild(b);
        }
        container.appendChild(frag);
    }

    // 初始化背景装饰
    (function initBackgroundDecor(){
        try{
            createBackgroundRibbons(6);
            createBackgroundBokeh(10);
        }catch(e){}
    })();

})();
