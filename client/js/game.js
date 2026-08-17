// DOM Elements 
const app = document.getElementById('app');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const loginModal = document.getElementById('login-modal');
const registerModal = document.getElementById('register-modal');
const leaderboardModal = document.getElementById('leaderboard-modal');
const hud = document.getElementById('hud');

const btnStart = document.getElementById('btn-start');
const btnShowLogin = document.getElementById('btn-show-login');
const btnShowRegister = document.getElementById('btn-show-register');
const btnShowLeaderboard = document.getElementById('btn-show-leaderboard');
const btnRestart = document.getElementById('btn-restart');
const btnMainMenu = document.getElementById('btn-main-menu');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const leaderboardList = document.getElementById('leaderboard-list');
const authStatusContainer = document.getElementById('auth-status-container');

// Game State
let animationId;
let isPlaying = false;
let score = 0;
let speed = 5;
let baseSpeed = 5;
let frameCount = 0;
let difficulty = 'easy';
let spawnRateBase = 120;

const carColors = ['#ff3b30', '#ff9500', '#ffcc00', '#4cd964', '#5ac8fa', '#007aff', '#5856d6', '#ff2d55', '#e91e63', '#9c27b0'];

const adjustColor = (color, amount) => {
    return '#' + color.replace(/^#/, '').replace(/../g, c => ('0'+Math.min(255, Math.max(0, parseInt(c, 16) + amount)).toString(16)).substr(-2));
};

const drawBeautifulCar = (x, y, baseColor, isPlayer=false) => {
    // Ground Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 8, 40, 70, 8);
    ctx.fill();

    // Tires
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.roundRect(x - 4, y + 12, 8, 16, 2); 
    ctx.roundRect(x + 36, y + 12, 8, 16, 2); 
    ctx.roundRect(x - 4, y + 54, 8, 16, 2); 
    ctx.roundRect(x + 36, y + 54, 8, 16, 2); 
    ctx.fill();

    // --- 3D CHASSIS ---
    const depth = 8;
    for (let i = depth; i >= 0; i--) {
        // Darken side layers, use base color for the top layer
        ctx.fillStyle = (i === 0) ? baseColor : adjustColor(baseColor, -50);
        
        ctx.beginPath();
        ctx.roundRect(x, y + i, 40, 70, 8);
        ctx.fill();
        
        // Draw taillights heavily on the extruded side faces
        if (i > 0) {
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(x + 6, y + i + 67, 8, 3);
            ctx.fillRect(x + 26, y + i + 67, 8, 3);
            
            // Front headlights
            ctx.fillStyle = isPlayer ? '#ffffff' : '#ffffaa';
            ctx.fillRect(x + 4, y + i + 1, 8, 2);
            ctx.fillRect(x + 28, y + i + 1, 8, 2);
        }
    }

    // Racing stripe / Gloss on top chassis
    if (isPlayer) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 18, y, 4, 70);
    } else {
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(x + 10, y, 20, 70);
    }

    // --- 3D CABIN ---
    const cx = x + 5;
    const cy = y + 18;
    const cw = 30;
    const ch = 26;
    const cabinDepth = 7;
    
    for (let i = cabinDepth; i >= 0; i--) {
        // Side layers are dark window glass, top is body color
        ctx.fillStyle = (i === 0) ? adjustColor(baseColor, 15) : '#1a1a1a';
        
        ctx.beginPath();
        ctx.roundRect(cx, cy + i, cw, ch, 4);
        ctx.fill();
        
        // Back window on the extruded layers
        if (i > 0 && i < cabinDepth) {
            ctx.fillStyle = '#050505';
            ctx.fillRect(cx + 4, cy + i + ch - 2, cw - 8, 2);
        }
    }

    // Windshield reflection on top roof
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fillRect(cx + 2, cy + 2, cw - 4, 5);

    // Roof racing stripe
    if (isPlayer) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 18, cy, 4, ch);
    }
};

// Player Object
const player = {
    x: 180,
    y: 500,
    width: 40,
    height: 70,
    speed: 6
};

// Controls
const keys = { ArrowLeft: false, ArrowRight: false, a: false, d: false };

window.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = false;
});

// Obstacles
let obstacles = [];
const lanePositions = [40, 110, 180, 250, 320];

const spawnObstacle = () => {
    const lane = lanePositions[Math.floor(Math.random() * lanePositions.length)];
    const color = carColors[Math.floor(Math.random() * carColors.length)];
    obstacles.push({
        x: lane,
        y: -100,
        width: 40,
        height: 70,
        color: color,
        markedForDeletion: false
    });
};

// Background scrolling
let bgY = 0;
const drawBackground = () => {
    // Perfect Road Design
    
    // Grass/Sidewalk bounds
    ctx.fillStyle = '#2e7d32'; // Deep grass green
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Curbs
    ctx.fillStyle = '#b0bec5';
    ctx.fillRect(15, 0, 10, canvas.height);
    ctx.fillRect(375, 0, 10, canvas.height);

    // Asphalt
    ctx.fillStyle = '#37474f';
    ctx.fillRect(25, 0, 350, canvas.height);

    // Continuous Edge Lines
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(30, 0, 4, canvas.height); 
    ctx.fillRect(366, 0, 4, canvas.height);

    // Dashed Lane Dividers (Yellow)
    ctx.fillStyle = '#ffeb3b';
    let dashHeight = 40;
    let gap = 30;
    let totalDash = dashHeight + gap;
    let offset = bgY % totalDash;
    
    for(let y = -totalDash + offset; y < canvas.height; y += totalDash) {
        ctx.fillRect(94, y, 4, dashHeight); // divider 1
        ctx.fillRect(164, y, 4, dashHeight); // divider 2
        ctx.fillRect(234, y, 4, dashHeight); // divider 3
        ctx.fillRect(304, y, 4, dashHeight); // divider 4
    }
    
    // Add speed effect lines on edges
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    let speedOffset = (bgY * 1.5) % totalDash;
    for(let y = -totalDash + speedOffset; y < canvas.height; y += totalDash) {
        ctx.fillRect(26, y, 2, dashHeight*1.5); 
        ctx.fillRect(372, y, 2, dashHeight*1.5); 
    }
    
    bgY += speed;
};

// Main Game Loop
const update = () => {
    if (!isPlaying) return;

    // Movement
    if ((keys.ArrowLeft || keys.a) && player.x > 0) player.x -= player.speed;
    if ((keys.ArrowRight || keys.d) && player.x < canvas.width - player.width) player.x += player.speed;

    // Background
    drawBackground();

    // Player
    drawBeautifulCar(player.x, player.y, '#00e5ff', true);

    // Obstacles
    frameCount++;
    if (frameCount % Math.max(15, Math.floor(spawnRateBase - speed * 5)) === 0) {
        spawnObstacle();
    }

    obstacles.forEach((obs, index) => {
        obs.y += speed;

        drawBeautifulCar(obs.x, obs.y, obs.color, false);

        // Collision 
        // using smaller hitbox
        const padding = 5;
        if (
            player.x + padding < obs.x + obs.width - padding &&
            player.x + player.width - padding > obs.x + padding &&
            player.y + padding < obs.y + obs.height - padding &&
            player.y + player.height - padding > obs.y + padding
        ) {
            gameOver();
        }

        if (obs.y > canvas.height) {
            obs.markedForDeletion = true;
            score += 10;
            document.getElementById('hud-score').innerText = score;
            if (score % 100 === 0) {
                speed += 0.5; // increase difficulty
                audio.playScore();
            }
        }
    });

    obstacles = obstacles.filter(obs => !obs.markedForDeletion);
    
    audio.updateEngineSpeed((speed - baseSpeed) / 10);

    animationId = requestAnimationFrame(update);
};

const startGame = () => {
    // Need user interaction to initialize AudioContext
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    startScreen.classList.add('hidden');
    app.classList.remove('hidden');
    gameOverScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    
    score = 0;
    
    // Set difficulty parameters
    if (difficulty === 'easy') {
        baseSpeed = 4;
        spawnRateBase = 120;
    } else if (difficulty === 'medium') {
        baseSpeed = 6;
        spawnRateBase = 90;
    } else if (difficulty === 'hard') {
        baseSpeed = 8;
        spawnRateBase = 60;
    }
    
    speed = baseSpeed;
    frameCount = 0;
    obstacles = [];
    player.x = 180;
    isPlaying = true;
    
    document.getElementById('hud-score').innerText = score;
    audio.playStart();
    audio.playEngine();
    
    update();
};

const gameOver = async () => {
    isPlaying = false;
    cancelAnimationFrame(animationId);
    audio.stopEngine();
    audio.playCrash();
    
    hud.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
    document.getElementById('final-score').innerText = score;
    
    if (api.isLoggedIn()) {
        try {
            document.getElementById('final-score').innerText += ' (Saving...)';
            await api.saveScore(score);
            document.getElementById('final-score').innerText = score;
        } catch (e) {
            console.error('Error saving score:', e);
            document.getElementById('final-score').innerText = score + ' (Failed to save)';
        }
    }
};

// UI Interactions
const diffButtons = document.querySelectorAll('.diff-btn');
diffButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        diffButtons.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        difficulty = e.target.getAttribute('data-diff');
    });
});

btnStart.addEventListener('click', startGame);
btnRestart.addEventListener('click', startGame);
btnMainMenu.addEventListener('click', () => {
    gameOverScreen.classList.add('hidden');
    app.classList.add('hidden');
    startScreen.classList.remove('hidden');
});

// Modals
document.getElementById('close-login').onclick = () => loginModal.classList.add('hidden');
document.getElementById('close-register').onclick = () => registerModal.classList.add('hidden');
document.getElementById('close-leaderboard').onclick = () => leaderboardModal.classList.add('hidden');

btnShowLogin.onclick = () => loginModal.classList.remove('hidden');
btnShowRegister.onclick = () => registerModal.classList.remove('hidden');
btnShowLeaderboard.onclick = async () => {
    leaderboardModal.classList.remove('hidden');
    leaderboardList.innerHTML = '<p>Loading...</p>';
    const scores = await api.getLeaderboard();
    leaderboardList.innerHTML = scores.map((s, i) => `
        <div class="lb-entry">
            <span class="lb-rank">#${i + 1}</span>
            <span class="lb-name">${s.username}</span>
            <span class="lb-score">${s.score}</span>
        </div>
    `).join('') || '<p>No scores yet.</p>';
};

// Auth handling
const updateAuthUI = () => {
    if (api.isLoggedIn()) {
        authStatusContainer.innerHTML = `Welcome, ${api.getUsername()}! <a href="#" id="logout-link" style="color:#ff007f;">Logout</a>`;
        btnShowLogin.classList.add('hidden');
        btnShowRegister.classList.add('hidden');
        
        document.getElementById('logout-link').onclick = (e) => {
            e.preventDefault();
            api.logout();
            updateAuthUI();
        };
    } else {
        authStatusContainer.innerHTML = 'Not logged in. Scores will not be saved.';
        btnShowLogin.classList.remove('hidden');
        btnShowRegister.classList.remove('hidden');
    }
};

loginForm.onsubmit = async (e) => {
    e.preventDefault();
    const u = document.getElementById('login-username').value;
    const p = document.getElementById('login-password').value;
    try {
        await api.login(u, p);
        loginModal.classList.add('hidden');
        updateAuthUI();
    } catch (err) {
        document.getElementById('login-error').innerText = err.message;
    }
};

registerForm.onsubmit = async (e) => {
    e.preventDefault();
    const u = document.getElementById('register-username').value;
    const p = document.getElementById('register-password').value;
    try {
        await api.register(u, p);
        registerModal.classList.add('hidden');
        updateAuthUI();
    } catch (err) {
        document.getElementById('register-error').innerText = err.message;
    }
};

// Initial setup
updateAuthUI();

// Draw static initial background
drawBackground();
