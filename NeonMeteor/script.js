const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const startMenu = document.getElementById("startMenu");
const startBtn = document.getElementById("startBtn");
const uiElement = document.getElementById("ui");

// --- ЛОГИКА РЕКОРДА (ШАГ 1): Находим элемент и достаем рекорд из памяти браузера ---
const highScoreElement = document.getElementById("highScore");
let highScore = localStorage.getItem("neonHighScore") || 0; 
highScoreElement.innerText = highScore; // Сразу выводим рекорд на экран

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let score = 0;
let gameOver = false;
let isPaused = false;
let gameStarted = false;

const player = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    radius: 15,
    color: "#00ffff" 
};

canvas.addEventListener("mousemove", (event) => {
    if (!gameStarted || isPaused || gameOver) return; 
    player.x = event.clientX;
    player.y = event.clientY;
});

window.addEventListener("keydown", (event) => {
    if (!gameStarted || gameOver) return; 
    if (event.key.toLowerCase() === "p" || event.key === "Escape") {
        isPaused = !isPaused; 
    }
});

startBtn.addEventListener("click", () => {
    startMenu.classList.add("hidden"); 
    uiElement.classList.remove("hidden"); 
    gameStarted = true; 
    
    player.x = canvas.width / 2;
    player.y = canvas.height - 100;
});

const stars = [];
for (let i = 0; i < 150; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2, 
        speed: Math.random() * 3 + 1 
    });
}

const enemies = [];

function spawnEnemy() {
    if (!gameStarted || isPaused || gameOver) return; 

    let speedMultiplier = 1; 
    let spawnCount = 1; 

    if (score >= 250) {
        speedMultiplier = 1.5; 
        spawnCount = 2; 
    }

    for (let i = 0; i < spawnCount; i++) {
        let radius = Math.random() * 20 + 15; 
        enemies.push({
            x: Math.random() * canvas.width, 
            y: -50, 
            radius: radius,
            speed: (Math.random() * 5 + 3) * speedMultiplier, 
            color: "#ff00aa" 
        });
    }
}

function update() {
    ctx.fillStyle = "rgba(5, 5, 16, 0.4)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ffffff";
    ctx.shadowBlur = 0; 
    for (let s of stars) {
        if (!isPaused) { 
            s.y += s.speed;
            if (s.y > canvas.height) {
                s.y = 0;
                s.x = Math.random() * canvas.width;
            }
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
    }

    if (!gameStarted) {
        requestAnimationFrame(update);
        return;
    }

    if (gameOver) return;

    if (isPaused) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.1)"; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.shadowBlur = 20;
        ctx.shadowColor = "#00ffff";
        ctx.fillStyle = "#ffffff";
        ctx.font = "60px 'Courier New'";
        ctx.textAlign = "center";
        ctx.fillText("ПАУЗА", canvas.width / 2, canvas.height / 2);
        
        ctx.font = "20px 'Courier New'";
        ctx.fillText("Нажми 'P', чтобы продолжить", canvas.width / 2, canvas.height / 2 + 50);

        requestAnimationFrame(update);
        return; 
    }

    if (score >= 250) {
        player.color = `hsl(${Date.now() / 5 % 360}, 100%, 50%)`;
    } else if (score >= 150) {
        player.color = "#00ff00";
    } else if (score >= 70) {
        player.color = "#ffaa00";
    } else {
        player.color = "#00ffff"; 
    }

    ctx.shadowBlur = 10;
    ctx.font = "18px 'Courier New'";
    ctx.textAlign = "right"; 
    
    let nextSkinText = "";
    if (score < 70) {
        nextSkinText = `Следующий скин: Золотой (осталось ${70 - score})`;
        ctx.fillStyle = "#ffaa00";
        ctx.shadowColor = "#ffaa00";
    } else if (score < 150) {
        nextSkinText = `Следующий скин: Зелёный (осталось ${150 - score})`;
        ctx.fillStyle = "#00ff00";
        ctx.shadowColor = "#00ff00";
    } else if (score < 250) {
        nextSkinText = `Следующий скин: Радужный (осталось ${250 - score})`;
        let rainbow = `hsl(${Date.now() / 5 % 360}, 100%, 50%)`;
        ctx.fillStyle = rainbow;
        ctx.shadowColor = rainbow;
    } else {
        nextSkinText = "🔥 ХАРДКОР 🔥";
        ctx.fillStyle = "#ff0000";
        ctx.shadowColor = "#ff0000";
    }
    ctx.fillText(nextSkinText, canvas.width - 20, 40);

    ctx.shadowBlur = 20; 
    ctx.shadowColor = player.color;
    ctx.fillStyle = player.color;
    
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - 20);      
    ctx.lineTo(player.x + 15, player.y + 15);  
    ctx.lineTo(player.x - 15, player.y + 15);  
    ctx.closePath();
    ctx.fill();

    if (score >= 150) {
        ctx.shadowBlur = 0; 
        ctx.strokeStyle = "#ffffff"; 
        ctx.lineWidth = 2; 
        
        ctx.beginPath();
        ctx.moveTo(player.x, player.y - 10);
        ctx.lineTo(player.x, player.y + 12);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(player.x - 8, player.y + 5);
        ctx.lineTo(player.x + 8, player.y + 5);
        ctx.stroke();
    }

    for (let i = 0; i < enemies.length; i++) {
        let enemy = enemies[i];
        enemy.y += enemy.speed; 

        ctx.shadowBlur = 20;
        ctx.shadowColor = enemy.color;
        ctx.strokeStyle = enemy.color;
        ctx.lineWidth = 3;
        
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
        ctx.stroke(); 

        let dx = player.x - enemy.x;
        let dy = player.y - enemy.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < player.radius + enemy.radius) {
            gameOver = true;
            
            ctx.shadowBlur = 50;
            ctx.shadowColor = "#ff0000";
            ctx.fillStyle = "#ffffff";
            ctx.font = "50px 'Courier New'";
            ctx.textAlign = "center";
            ctx.fillText("АВАРИЯ!", canvas.width / 2, canvas.height / 2 - 20);
            
            ctx.font = "30px 'Courier New'";
            ctx.fillText("Твой счёт: " + score, canvas.width / 2, canvas.height / 2 + 30);
            
            setTimeout(() => { location.reload(); }, 2500); 
        }

        if (enemy.y > canvas.height + enemy.radius) {
            enemies.splice(i, 1); 
            i--; 
            
            score++; 
            scoreElement.innerText = score; 

            // --- ЛОГИКА РЕКОРДА (ШАГ 2): Обновляем и сохраняем, если побили старый рекорд ---
            if (score > highScore) {
                highScore = score; // Обновляем переменную
                highScoreElement.innerText = highScore; // Обновляем текст на экране
                localStorage.setItem("neonHighScore", highScore); // Сохраняем в память браузера!
            }
        }
    }

    requestAnimationFrame(update);
}

setInterval(spawnEnemy, 300);
update();

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});