const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const levelDisplay = document.getElementById("level");
const timerDisplay = document.getElementById("timer");
const message = document.getElementById("message");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const player = {
    x: 50,
    y: 350,
    width: 35,
    height: 45,
    speed: 5,
    velocityY: 0,
    jumping: false
};

let score = 0;
let level = 1;
let timeLeft = 60;
let gameRunning = false;
let gameOver = false;
let keys = {};
let timerInterval;

const gravity = 0.7;
const ground = 395;

let obstacles = [];

function createLevel() {
    obstacles = [
        { x: 230, y: 360, width: 35, height: 35, type: "press" },
        { x: 430, y: 330, width: 45, height: 65, type: "robot" },
        { x: 650, y: 370, width: 100, height: 25, type: "conveyor" }
    ];
}

function drawPlayer() {
    ctx.fillStyle = "#f1c40f";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    ctx.fillStyle = "#17202a";
    ctx.fillRect(player.x + 22, player.y + 10, 6, 6);

    ctx.fillStyle = "#e67e22";
    ctx.fillRect(player.x + 5, player.y + 45, 10, 5);
    ctx.fillRect(player.x + 23, player.y + 45, 10, 5);
}

function drawFactory() {
    ctx.fillStyle = "#34495e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#7f8c8d";
    ctx.fillRect(0, ground, canvas.width, 55);

    ctx.fillStyle = "#f1c40f";
    for (let x = 0; x < canvas.width; x += 60) {
        ctx.fillRect(x, ground + 20, 30, 5);
    }

    ctx.fillStyle = "#95a5a6";
    ctx.fillRect(80, 80, 80, 100);
    ctx.fillRect(350, 100, 100, 80);
    ctx.fillRect(700, 70, 100, 110);

    ctx.fillStyle = "#e74c3c";
    ctx.fillRect(110, 40, 20, 40);
    ctx.fillRect(390, 60, 20, 40);
}

function drawObstacles() {
    obstacles.forEach(obstacle => {
        if (obstacle.type === "press") {
            ctx.fillStyle = "#e74c3c";
            ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            ctx.fillStyle = "#c0392b";
            ctx.fillRect(obstacle.x - 8, obstacle.y - 10, 50, 10);
        }

        if (obstacle.type === "robot") {
            ctx.fillStyle = "#3498db";
            ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            ctx.fillStyle = "#f1c40f";
            ctx.fillRect(obstacle.x + 10, obstacle.y - 15, 25, 15);
        }

        if (obstacle.type === "conveyor") {
            ctx.fillStyle = "#7f8c8d";
            ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

            ctx.fillStyle = "#2c3e50";
            for (let x = obstacle.x + 5; x < obstacle.x + obstacle.width; x += 20) {
                ctx.beginPath();
                ctx.arc(x, obstacle.y + 12, 6, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    });
}

function updatePlayer() {
    if (keys["ArrowRight"] || keys["d"]) {
        player.x += player.speed;
    }

    if (keys["ArrowLeft"] || keys["a"]) {
        player.x -= player.speed;
    }

    if ((keys["ArrowUp"] || keys[" "] || keys["w"]) && !player.jumping) {
        player.velocityY = -13;
        player.jumping = true;
    }

    player.velocityY += gravity;
    player.y += player.velocityY;

    if (player.y + player.height >= ground) {
        player.y = ground - player.height;
        player.velocityY = 0;
        player.jumping = false;
    }

    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
}

function checkCollisions() {
    for (const obstacle of obstacles) {
        if (
            player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y
        ) {
            endGame(false);
            return;
        }
    }

    if (player.x >= canvas.width - player.width) {
        nextLevel();
    }
}

function nextLevel() {
    if (level >= 5) {
        endGame(true);
        return;
    }

    level++;
    score += 100;
    player.x = 30;
    player.y = ground - player.height;
    player.velocityY = 0;

    createLevel();
    updateHUD();
}

function updateHUD() {
    scoreDisplay.textContent = score;
    levelDisplay.textContent = level;
    timerDisplay.textContent = timeLeft;
}

function draw() {
    drawFactory();
    drawObstacles();
    drawPlayer();
}

function gameLoop() {
    if (!gameRunning) return;

    updatePlayer();
    checkCollisions();
    draw();

    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}

function startGame() {
    clearInterval(timerInterval);

    score = 0;
    level = 1;
    timeLeft = 60;
    gameOver = false;
    gameRunning = true;

    player.x = 50;
    player.y = ground - player.height;
    player.velocityY = 0;
    player.jumping = false;

    createLevel();
    updateHUD();

    message.style.display = "none";

    timerInterval = setInterval(() => {
        if (!gameRunning) return;

        timeLeft--;
        updateHUD();

        if (timeLeft <= 0) {
            endGame(false);
        }
    }, 1000);

    draw();
    requestAnimationFrame(gameLoop);
}

function endGame(won) {
    if (!gameRunning) return;

    gameRunning = false;
    gameOver = true;
    clearInterval(timerInterval);

    message.style.display = "flex";

    if (won) {
        message.innerHTML = `
            <h2>🏆 YOU WIN!</h2>
            <p>You completed all 5 factory levels!</p>
            <p>Final Score: ${score}</p>
            <button id="playAgain">Play Again</button>
        `;
    } else {
        message.innerHTML = `
            <h2>💥 GAME OVER!</h2>
            <p>You couldn't escape the factory!</p>
            <p>Final Score: ${score}</p>
            <button id="playAgain">Try Again</button>
        `;
    }

    document.getElementById("playAgain").addEventListener("click", startGame);
}

document.addEventListener("keydown", event => {
    keys[event.key] = true;
});

document.addEventListener("keyup", event => {
    keys[event.key] = false;
});

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);

createLevel();
draw();
updateHUD();