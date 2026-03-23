document.addEventListener('DOMContentLoaded', () => {
    // Referencias del DOM
    const gameContainer = document.getElementById('game-container');
    const player = document.getElementById('player');
    const healthDisplay = document.getElementById('health');
    const scoreDisplay = document.getElementById('score');
    const arrowsDisplay = document.getElementById('arrows');
    const gameOverScreen = document.getElementById('game-over');
    const finalScoreDisplay = document.getElementById('final-score');
    const restartBtn = document.getElementById('restart-btn');
    const startScreen = document.getElementById('start-screen');
    const startBtn = document.getElementById('start-btn');
    const pauseScreen = document.getElementById('pause-screen');
    const resumeBtn = document.getElementById('resume-btn');
    const quitBtn = document.getElementById('quit-btn');
    const timeDisplay = document.getElementById('time');
    const characterSelectBtn = document.getElementById('character-select-btn');
    const backToMenuBtn = document.getElementById('back-to-menu-btn');
    const characterSelectScreen = document.getElementById('character-select-screen');
    const confirmCharacterBtn = document.getElementById('confirm-character-btn');
    const backBtn = document.getElementById('back-btn');
    const playerNameInput = document.getElementById('player-name');
    const playerNameDisplay = document.getElementById('player-name-display');
    const soundSelect = document.getElementById('sound-select');
    const characterOptions = document.querySelectorAll('.character-option');

    // Referencias de audio
    const soundShoot = document.getElementById('sound-shoot');
    const soundHit = document.getElementById('sound-hit');
    const soundTreasure = document.getElementById('sound-treasure');
    const soundPowerup = document.getElementById('sound-powerup');
    const soundGameover = document.getElementById('sound-gameover');
    const soundBackground = document.getElementById('sound-background');
    const soundExplosion = document.getElementById('sound-explosion');

    // Función para reproducir sonidos
    function playSound(audio, volume = 1.0) {
        // Clonar el audio para permitir múltiples reproducciones simultáneas
        const sound = audio.cloneNode();
        sound.volume = volume;
        sound.play().catch(error => {
            // Manejar errores de reproducción (común en navegadores móviles)
            console.log("Error reproduciendo audio:", error);
        });
    }

    // Tamaño del juego
    const gameWidth = gameContainer.offsetWidth;
    const gameHeight = gameContainer.offsetHeight;

    // Estado del juego
    let gameState = {
        playerX: gameWidth / 4,
        playerY: gameHeight / 2,
        playerWidth: 100, // Ajustado al tamaño real del sprite del jugador
        playerHeight: 100, // Ajustado al tamaño real del sprite del jugador
        playerSpeed: 5,
        health: 100,
        score: 0,
        arrows: 5,
        arrowSpeed: 8,
        obstacles: [],
        rewards: [],
        powerups: [],
        shootedArrows: [],
        bubbles: [],
        seaweeds: [],
        rocks: [],
        gameRunning: false,
        gamePaused: false,
        obstacleInterval: null,
        rewardInterval: null,
        powerupHealthInterval: null,
        powerupArrowsInterval: null,
        gameTime: 0,
        timerInterval: null,
        soundEnabled: true,
        playerName: 'Buzo', // Nombre por defecto
        selectedCharacter: 1, // Default es el buzo original
        obstacleSpeedMultiplier: 1.0, // Multiplicador de velocidad para obstáculos
        keys: {
            ArrowUp: false,
            ArrowDown: false,
            ArrowLeft: false,
            ArrowRight: false,
            Space: false,
            Escape: false
        }
    };

    function showCharacterSelect() {
        startScreen.style.display = 'none';
        characterSelectScreen.style.display = 'flex';

        // Reproducir sonido de selección
        if (gameState.soundEnabled) {
            playSound(soundSelect, 0.7);
        }
    }

    // Reemplaza estas dos funciones en tu código:

// Función para aplicar el personaje seleccionado - CORREGIDA
function applySelectedCharacter() {
    const characterId = gameState.selectedCharacter;
    
    // Usar URL completa en lugar de tokens para evitar errores
    if (characterId === 1) {
        // URL específica del buzo clásico
        player.style.backgroundImage = `url('https://firebasestorage.googleapis.com/v0/b/logs-3a55f.appspot.com/o/Buceador_tridente_ampliado.png?alt=media&token=a37859c7-d33c-4abd-a6fb-8bc4912693ca')`;
    } 
    else if (characterId === 4) {
        // URL específica para el cazatesoros
        player.style.backgroundImage = `url('https://firebasestorage.googleapis.com/v0/b/logs-3a55f.appspot.com/o/buzo-4-removebg-preview.png?alt=media&token=ba68748e-b258-41d7-9146-f2371717b0dc')`;
    }
    else {
        // URL para personajes 2 y 3 que siguen el patrón normal
        player.style.backgroundImage = `url('https://firebasestorage.googleapis.com/v0/b/logs-3a55f.appspot.com/o/buzo-${characterId}.png?alt=media&token=${getCharacterToken(characterId)}')`;
    }
}

// Función para obtener el token correcto según el personaje - CORREGIDA
function getCharacterToken(characterId) {
    switch(characterId) {
        case 2: 
            return '58fe557e-d449-4aee-860b-cafc81bf6b3f';
        case 3: 
            return '574fc76d-8f56-457c-a1fb-d5c7d4ccdbd0';
        default:
            return '';
    }
}

    // Crear burbujas iniciales
    createInitialDecorations();

    // Control del personaje
    document.addEventListener('keydown', (e) => {
        if (e.code === 'ArrowUp') gameState.keys.ArrowUp = true;
        if (e.code === 'ArrowDown') gameState.keys.ArrowDown = true;
        if (e.code === 'ArrowLeft') gameState.keys.ArrowLeft = true;
        if (e.code === 'ArrowRight') gameState.keys.ArrowRight = true;
        if (e.code === 'Space') gameState.keys.Space = true;

        // Manejar tecla de pausa (Escape)
        if (e.code === 'Escape' && gameState.gameRunning) {
            togglePause();
        }
    });

    document.addEventListener('keyup', (e) => {
        if (e.code === 'ArrowUp') gameState.keys.ArrowUp = false;
        if (e.code === 'ArrowDown') gameState.keys.ArrowDown = false;
        if (e.code === 'ArrowLeft') gameState.keys.ArrowLeft = false;
        if (e.code === 'ArrowRight') gameState.keys.ArrowRight = false;
        if (e.code === 'Space') gameState.keys.Space = false;
    });

    // Función para formatear el tiempo (mm:ss)
    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    // Función para actualizar el temporizador
    function updateTimer() {
        gameState.gameTime++;
        timeDisplay.textContent = formatTime(gameState.gameTime);

        // Aumentar velocidad de obstáculos cada minuto
        if (gameState.gameTime % 60 === 0 && gameState.gameTime > 0) {
            gameState.obstacleSpeedMultiplier += 0.2;
            console.log(`Velocidad de obstáculos aumentada a ${gameState.obstacleSpeedMultiplier}`);
        }
    }

    // Función para alternar la pausa
    function togglePause() {
        gameState.gamePaused = !gameState.gamePaused;

        if (gameState.gamePaused) {
            // Pausar el juego
            pauseScreen.style.display = 'flex';
            clearInterval(gameState.obstacleInterval);
            clearInterval(gameState.rewardInterval);
            clearInterval(gameState.powerupHealthInterval);
            clearInterval(gameState.powerupArrowsInterval);
            // Pausar el temporizador
            clearInterval(gameState.timerInterval);

            // Pausar la música de fondo
            soundBackground.pause();
        } else {
            // Reanudar el juego
            pauseScreen.style.display = 'none';
            gameState.obstacleInterval = setInterval(createObstacle, 1000);
            gameState.rewardInterval = setInterval(createReward, 5000); // Reducida frecuencia a 5 segundos
            scheduleHealthPowerups(); // Función para programar los powerups de salud
            gameState.powerupArrowsInterval = setInterval(() => createPowerup('arrows'), 7000);
            // Reanudar el temporizador
            gameState.timerInterval = setInterval(updateTimer, 1000);

            // Reanudar la música de fondo
            if (gameState.soundEnabled) {
                soundBackground.play().catch(error => console.log("Error reproduciendo audio de fondo:", error));
            }

            requestAnimationFrame(gameLoop);
        }
    }

    // Programar los power-ups de salud basados en la vida actual
    function scheduleHealthPowerups() {
        // Limpiar el intervalo existente
        if (gameState.powerupHealthInterval) {
            clearInterval(gameState.powerupHealthInterval);
        }

        // Sólo crear power-ups de salud si la vida es menor que 100
        if (gameState.health < 100) {
            // Si tiene poca vida, aparecen con más frecuencia
            const interval = gameState.health < 50 ? 15000 : 20000;
            gameState.powerupHealthInterval = setInterval(() => {
                if (gameState.health < 100) {
                    createPowerup('health');
                }
            }, interval);
        } else {
            // Revisar periódicamente si la vida ha descendido
            gameState.powerupHealthInterval = setInterval(() => {
                if (gameState.health < 100) {
                    // Reconfigurar el intervalo cuando la vida baja
                    scheduleHealthPowerups();
                }
            }, 5000);
        }
    }

    // Actualizar posición del jugador - CORREGIDO PARA EVITAR QUE SALGA DE LA PANTALLA
    function updatePlayerPosition() {
        // Movimiento vertical
        if (gameState.keys.ArrowUp && gameState.playerY > 0) {
            gameState.playerY -= gameState.playerSpeed;
        }
        if (gameState.keys.ArrowDown && gameState.playerY < gameHeight - gameState.playerHeight) {
            gameState.playerY += gameState.playerSpeed;
        }

        // Movimiento horizontal
        if (gameState.keys.ArrowLeft && gameState.playerX > 0) {
            gameState.playerX -= gameState.playerSpeed;
        }
        if (gameState.keys.ArrowRight && gameState.playerX < gameWidth - gameState.playerWidth) {
            gameState.playerX += gameState.playerSpeed;
        }

        // Aplicar restricciones para asegurar que el jugador no salga de los límites
        // Límites horizontales
        if (gameState.playerX < 0) gameState.playerX = 0;
        if (gameState.playerX > gameWidth - gameState.playerWidth) {
            gameState.playerX = gameWidth - gameState.playerWidth;
        }

        // Límites verticales
        if (gameState.playerY < 0) gameState.playerY = 0;
        if (gameState.playerY > gameHeight - gameState.playerHeight) {
            gameState.playerY = gameHeight - gameState.playerHeight;
        }

        // Actualizar posición visual
        player.style.left = gameState.playerX + 'px';
        player.style.top = gameState.playerY + 'px';
    }

    // Función para disparar flechas
    let lastFireTime = 0;
    function handleShooting() {
        const currentTime = Date.now();
        if (gameState.keys.Space && gameState.arrows > 0 && currentTime - lastFireTime > 200) {
            shootArrow();
            gameState.arrows--;
            arrowsDisplay.textContent = gameState.arrows;
            lastFireTime = currentTime;

            // Reproducir sonido de disparo
            if (gameState.soundEnabled) {
                playSound(soundShoot, 0.7);
            }
        }
    }

    function shootArrow() {
        const arrow = document.createElement('div');
        arrow.className = 'arrow';
        arrow.style.left = (gameState.playerX + gameState.playerWidth) + 'px';
        arrow.style.top = (gameState.playerY + gameState.playerHeight / 2 - 30) + 'px'; // Ajustado para que salga del centro
        gameContainer.appendChild(arrow);
        gameState.shootedArrows.push({
            element: arrow,
            x: gameState.playerX + gameState.playerWidth,
            y: gameState.playerY + gameState.playerHeight / 2 - 30
        });
    }

    // Actualizar movimiento de las flechas
    function updateArrows() {
        for (let i = 0; i < gameState.shootedArrows.length; i++) {
            const arrow = gameState.shootedArrows[i];
            arrow.x += gameState.arrowSpeed;
            arrow.element.style.left = arrow.x + 'px';

            // Eliminar flechas que salen de la pantalla
            if (arrow.x > gameWidth) {
                gameContainer.removeChild(arrow.element);
                gameState.shootedArrows.splice(i, 1);
                i--;
            }
        }
    }

    // Crear obstáculos
    function createObstacle() {
        if (!gameState.gameRunning || gameState.gamePaused) return;

        const obstacle = document.createElement('div');
        obstacle.className = 'obstacle';
        const obstacleY = Math.random() * (gameHeight - 60); // Ajustado para el tamaño del obstáculo
        obstacle.style.left = gameWidth + 'px';
        obstacle.style.top = obstacleY + 'px';
        gameContainer.appendChild(obstacle);

        // Aplicar el multiplicador de velocidad a los obstáculos
        const baseSpeed = 2 + Math.random() * 2;
        const adjustedSpeed = baseSpeed * gameState.obstacleSpeedMultiplier;

        gameState.obstacles.push({
            element: obstacle,
            x: gameWidth,
            y: obstacleY,
            width: 60, // Ajustado al tamaño real del sprite
            height: 60, // Ajustado al tamaño real del sprite
            speed: adjustedSpeed
        });
    }

    // Crear recompensas
    function createReward() {
        if (!gameState.gameRunning || gameState.gamePaused) return;

        const reward = document.createElement('div');
        reward.className = 'reward';
        const rewardY = Math.random() * (gameHeight - 60); // Ajustado para el tamaño de la recompensa
        reward.style.left = gameWidth + 'px';
        reward.style.top = rewardY + 'px';
        gameContainer.appendChild(reward);

        gameState.rewards.push({
            element: reward,
            x: gameWidth,
            y: rewardY,
            width: 60, // Ajustado al tamaño real del sprite
            height: 60, // Ajustado al tamaño real del sprite
            speed: 1.5 + Math.random()
        });
    }

    // Crear power-ups con tipos específicos
    function createPowerup(type) {
        if (!gameState.gameRunning || gameState.gamePaused) return;

        // No crear power-ups de salud si la vida está al 100% 
        if (type === 'health' && gameState.health >= 100) {
            return;
        }

        const powerup = document.createElement('div');
        powerup.className = type === 'health' ? 'powerup-health' : 'powerup-arrows';
        const powerupY = Math.random() * (gameHeight - 60); // Ajustado para el tamaño del power-up
        powerup.style.left = gameWidth + 'px';
        powerup.style.top = powerupY + 'px';
        gameContainer.appendChild(powerup);

        gameState.powerups.push({
            element: powerup,
            x: gameWidth,
            y: powerupY,
            width: 60, // Ajustado al tamaño real del sprite
            height: 60, // Ajustado al tamaño real del sprite
            speed: 1.5 + Math.random(),
            type: type
        });
    }

    // Actualizar posiciones de obstáculos, recompensas y powerups
    function updateGameObjects() {
        // Actualizar obstáculos
        for (let i = 0; i < gameState.obstacles.length; i++) {
            const obstacle = gameState.obstacles[i];
            obstacle.x -= obstacle.speed;
            obstacle.element.style.left = obstacle.x + 'px';

            // Eliminar obstáculos que salen de la pantalla
            if (obstacle.x < -60) { // Ajustado para el tamaño del obstáculo
                gameContainer.removeChild(obstacle.element);
                gameState.obstacles.splice(i, 1);
                i--;
            }
        }

        // Actualizar recompensas
        for (let i = 0; i < gameState.rewards.length; i++) {
            const reward = gameState.rewards[i];
            reward.x -= reward.speed;
            reward.element.style.left = reward.x + 'px';

            // Eliminar recompensas que salen de la pantalla
            if (reward.x < -60) { // Ajustado para el tamaño de la recompensa
                gameContainer.removeChild(reward.element);
                gameState.rewards.splice(i, 1);
                i--;
            }
        }

        // Actualizar power-ups
        for (let i = 0; i < gameState.powerups.length; i++) {
            const powerup = gameState.powerups[i];
            powerup.x -= powerup.speed;
            powerup.element.style.left = powerup.x + 'px';

            // Eliminar power-ups que salen de la pantalla
            if (powerup.x < -60) { // Ajustado para el tamaño del power-up
                gameContainer.removeChild(powerup.element);
                gameState.powerups.splice(i, 1);
                i--;
            }
        }

        // Actualizar burbujas
        for (let i = 0; i < gameState.bubbles.length; i++) {
            const bubble = gameState.bubbles[i];
            bubble.y -= bubble.speed;
            bubble.element.style.top = bubble.y + 'px';

            // Recrear burbujas que salen de la pantalla
            if (bubble.y < -20) {
                bubble.y = gameHeight + 10;
                bubble.x = Math.random() * gameWidth;
                bubble.element.style.left = bubble.x + 'px';
            }
        }
    }

    // Detectar colisiones
    function checkCollisions() {
        const playerRect = {
            x: gameState.playerX,
            y: gameState.playerY,
            width: gameState.playerWidth,
            height: gameState.playerHeight
        };

        // Colisiones con obstáculos
        for (let i = 0; i < gameState.obstacles.length; i++) {
            const obstacle = gameState.obstacles[i];
            const obstacleRect = {
                x: obstacle.x,
                y: obstacle.y,
                width: obstacle.width,
                height: obstacle.height
            };

            if (checkRectCollision(playerRect, obstacleRect)) {
                gameState.health -= 10;
                healthDisplay.textContent = gameState.health;
                gameContainer.removeChild(obstacle.element);
                gameState.obstacles.splice(i, 1);
                i--;

                // Reproducir sonido de daño
                if (gameState.soundEnabled) {
                    playSound(soundHit, 0.8);
                }

                if (gameState.health <= 0) {
                    endGame();
                }

                // Si la vida bajó, verificar si necesitamos crear power-ups de salud
                if (gameState.health < 100) {
                    scheduleHealthPowerups();
                }
            }

            // Comprobar colisiones con flechas
            for (let j = 0; j < gameState.shootedArrows.length; j++) {
                const arrow = gameState.shootedArrows[j];
                const arrowRect = {
                    x: arrow.x,
                    y: arrow.y,
                    width: 60, // Ajustado al tamaño real del sprite
                    height: 60, // Ajustado al tamaño real del sprite
                };

                if (checkRectCollision(arrowRect, obstacleRect)) {
                    gameState.score += 5;
                    scoreDisplay.textContent = gameState.score;
                    gameContainer.removeChild(arrow.element);
                    gameState.shootedArrows.splice(j, 1);
                    j--;
                    gameContainer.removeChild(obstacle.element);
                    gameState.obstacles.splice(i, 1);
                    i--;

                    // Reproducir sonido de explosión en lugar del sonido de impacto
                    if (gameState.soundEnabled) {
                        playSound(soundExplosion, 0.6);
                    }

                    break;
                }
            }
        }

        // Colisiones con recompensas
        for (let i = 0; i < gameState.rewards.length; i++) {
            const reward = gameState.rewards[i];
            const rewardRect = {
                x: reward.x,
                y: reward.y,
                width: reward.width,
                height: reward.height
            };

            if (checkRectCollision(playerRect, rewardRect)) {
                // Sumar puntos de 5 en 5 
                gameState.score += 5;
                scoreDisplay.textContent = gameState.score;
                gameContainer.removeChild(reward.element);
                gameState.rewards.splice(i, 1);
                i--;

                // Reproducir sonido de tesoro
                if (gameState.soundEnabled) {
                    playSound(soundTreasure, 0.8);
                }
            }
        }

        // Colisiones con power-ups
        for (let i = 0; i < gameState.powerups.length; i++) {
            const powerup = gameState.powerups[i];
            const powerupRect = {
                x: powerup.x,
                y: powerup.y,
                width: powerup.width,
                height: powerup.height
            };

            if (checkRectCollision(playerRect, powerupRect)) {
                if (powerup.type === 'health') {
                    gameState.health = Math.min(100, gameState.health + 20);
                    healthDisplay.textContent = gameState.health;

                    // Si la vida llegó a 100, ajustar intervalos de power-ups de salud
                    if (gameState.health >= 100) {
                        scheduleHealthPowerups();
                    }
                } else if (powerup.type === 'arrows') {
                    gameState.arrows += 3;
                    arrowsDisplay.textContent = gameState.arrows;
                }

                gameContainer.removeChild(powerup.element);
                gameState.powerups.splice(i, 1);
                i--;

                // Reproducir sonido de power-up
                if (gameState.soundEnabled) {
                    playSound(soundPowerup, 0.8);
                }
            }
        }
    }

    // Función para verificar colisión entre dos rectángulos
    function checkRectCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y;
    }

    // Crear decoraciones iniciales
    function createInitialDecorations() {
        // Crear burbujas
        for (let i = 0; i < 20; i++) {
            createBubble();
        }
    }

    // Crear burbujas
    function createBubble() {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        const size = 5 + Math.random() * 15;
        const bubbleX = Math.random() * gameWidth;
        const bubbleY = Math.random() * gameHeight + gameHeight / 2;
        bubble.style.width = size + 'px';
        bubble.style.height = size + 'px';
        bubble.style.left = bubbleX + 'px';
        bubble.style.top = bubbleY + 'px';
        gameContainer.appendChild(bubble);

        gameState.bubbles.push({
            element: bubble,
            x: bubbleX,
            y: bubbleY,
            size: size,
            speed: 0.5 + Math.random()
        });
    }

    // Iniciar juego
    function startGame() {
        resetGame();
        applySelectedCharacter();
        gameState.gameRunning = true;
        gameState.gamePaused = false;
        startScreen.style.display = 'none';
        pauseScreen.style.display = 'none';

        // Iniciar música de fondo
        if (gameState.soundEnabled) {
            soundBackground.currentTime = 0;
            soundBackground.volume = 0.3;
            soundBackground.play().catch(error => console.log("Error reproduciendo audio de fondo:", error));
        }

        // Resetear el multiplicador de velocidad
        gameState.obstacleSpeedMultiplier = 1.0;

        // Crear obstáculos, recompensas y power-ups periódicamente
        gameState.obstacleInterval = setInterval(createObstacle, 1000);
        gameState.rewardInterval = setInterval(createReward, 5000); // Reducida frecuencia a 5 segundos
        scheduleHealthPowerups(); // Programar los power-ups de salud según la vida
        gameState.powerupArrowsInterval = setInterval(() => createPowerup('arrows'), 7000);

        // Iniciar el temporizador
        gameState.gameTime = 0;
        timeDisplay.textContent = formatTime(gameState.gameTime);
        gameState.timerInterval = setInterval(updateTimer, 1000);

        // Iniciar bucle principal del juego
        requestAnimationFrame(gameLoop);
    }

    // Fin del juego
    function endGame() {
        gameState.gameRunning = false;
        clearInterval(gameState.obstacleInterval);
        clearInterval(gameState.rewardInterval);
        clearInterval(gameState.powerupHealthInterval);
        clearInterval(gameState.powerupArrowsInterval);
        // Detener el temporizador
        clearInterval(gameState.timerInterval);

        finalScoreDisplay.textContent = gameState.score;
        gameOverScreen.style.display = 'flex';

        // Detener música de fondo
        soundBackground.pause();

        // Reproducir sonido de game over
        if (gameState.soundEnabled) {
            playSound(soundGameover, 0.8);
        }
    }

    // Reiniciar juego
    function resetGame() {
        // Eliminar todos los elementos existentes
        gameState.obstacles.forEach(obstacle => gameContainer.removeChild(obstacle.element));
        gameState.rewards.forEach(reward => gameContainer.removeChild(reward.element));
        gameState.powerups.forEach(powerup => gameContainer.removeChild(powerup.element));
        gameState.shootedArrows.forEach(arrow => gameContainer.removeChild(arrow.element));

        // Reiniciar estado del juego
        gameState.obstacles = [];
        gameState.rewards = [];
        gameState.powerups = [];
        gameState.shootedArrows = [];
        gameState.playerX = gameWidth / 4;
        gameState.playerY = gameHeight / 2;
        gameState.health = 100;
        gameState.score = 0;
        gameState.arrows = 5;
        gameState.gameTime = 0;
        gameState.obstacleSpeedMultiplier = 1.0;

        // Actualizar pantalla
        player.style.left = gameState.playerX + 'px';
        player.style.top = gameState.playerY + 'px';
        healthDisplay.textContent = gameState.health;
        scoreDisplay.textContent = gameState.score;
        arrowsDisplay.textContent = gameState.arrows;
        timeDisplay.textContent = formatTime(gameState.gameTime);
        gameOverScreen.style.display = 'none';
        pauseScreen.style.display = 'none';

        playerNameDisplay.textContent = `Buzo: ${gameState.playerName}`;
    }


    // Volver al menú principal
    function quitToMenu() {
        resetGame();
        gameState.gameRunning = false;
        gameState.gamePaused = false;
        pauseScreen.style.display = 'none';
        startScreen.style.display = 'flex';

        // Detener música de fondo
        soundBackground.pause();
    }

    // Bucle principal del juego
    function gameLoop() {
        if (!gameState.gameRunning) return;
        if (gameState.gamePaused) return;

        updatePlayerPosition();
        handleShooting();
        updateArrows();
        updateGameObjects();
        checkCollisions();

        requestAnimationFrame(gameLoop);
    }

    // Event listeners para botones
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', startGame);
    resumeBtn.addEventListener('click', togglePause);
    quitBtn.addEventListener('click', quitToMenu);

    // Event listener para el botón de selección de personaje
    characterSelectBtn.addEventListener('click', showCharacterSelect);

    // Event listeners para las opciones de personaje
    characterOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Quitar la selección de todos
            characterOptions.forEach(opt => opt.classList.remove('selected'));
            // Añadir la selección al actual
            option.classList.add('selected');
            // Guardar el personaje seleccionado
            gameState.selectedCharacter = parseInt(option.dataset.character);

            // Reproducir sonido de selección
            if (gameState.soundEnabled) {
                playSound(soundSelect, 0.5);
            }
        });
    });

    // Event listener para confirmar personaje
    confirmCharacterBtn.addEventListener('click', () => {
        // Guardar el nombre del jugador (si está vacío, usar nombre por defecto)
        gameState.playerName = playerNameInput.value.trim() || 'Buzo';

        // Volver a la pantalla de inicio
        characterSelectScreen.style.display = 'none';
        startScreen.style.display = 'flex';

        // Mostrar el nombre del jugador en el HUD
        playerNameDisplay.textContent = `Buzo: ${gameState.playerName}`;

        // Reproducir sonido de selección
        if (gameState.soundEnabled) {
            playSound(soundSelect, 0.7);
        }
    });

    // Event listener para volver al menú principal
    backBtn.addEventListener('click', () => {
        characterSelectScreen.style.display = 'none';
        startScreen.style.display = 'flex';

        // Reproducir sonido de selección
        if (gameState.soundEnabled) {
            playSound(soundSelect, 0.5);
        }
    });

    // Event listener para volver al menú después de game over
    backToMenuBtn.addEventListener('click', quitToMenu);
});