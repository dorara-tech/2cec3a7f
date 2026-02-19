const COLS = 11;
const ROWS = 22;
const EMPTY = 0;

const SHAPES = [
    [],
    [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    [
        [2, 0, 0],
        [2, 2, 2],
        [0, 0, 0]
    ],
    [
        [0, 0, 3],
        [3, 3, 3],
        [0, 0, 0]
    ],
    [
        [4, 4],
        [4, 4]
    ],
    [
        [0, 5, 5],
        [5, 5, 0],
        [0, 0, 0]
    ],
    [
        [0, 6, 0],
        [6, 6, 6],
        [0, 0, 0]
    ],
    [
        [7, 7, 0],
        [0, 7, 7],
        [0, 0, 0]
    ]
];

const COLORS = [
    'transparent',
    'I',
    'J',
    'L',
    'O',
    'S',
    'T',
    'Z'
];

let board = [];
let score = 0;
let level = 1;
let linesClearedTotal = 0;
let gameOver = false;
let paused = false;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let currentPiece, nextPiece;
let gameLoop;

let gameSettings = {
    difficulty: 'medium',
    theme: 'default'
};

let boardElement, nextPieceElement, scoreElement, levelElement;
let pauseButton, menuButton;
let pauseModal, resumeButton, restartButton, settingsModalButton;

let leftButton, rightButton, rotateButton, softDropButton;

let isSoftDropping = false;
let softDropInterval;

function init() {
    loadGameSettings();
    
    applyDifficulty();
    
    applyTheme();
    
    boardElement = document.getElementById('board');
    nextPieceElement = document.getElementById('next-piece');
    scoreElement = document.getElementById('score');
    levelElement = document.getElementById('level');
    pauseButton = document.getElementById('pause-button');
    
    pauseModal = document.getElementById('pause-modal');
    resumeButton = document.getElementById('resume-button');
    restartButton = document.getElementById('restart-button');
    settingsModalButton = document.getElementById('settings-modal-button');
    menuButton = document.getElementById('menu-button');
    
    leftButton = document.getElementById('left-button');
    rightButton = document.getElementById('right-button');
    rotateButton = document.getElementById('rotate-button');
    softDropButton = document.getElementById('soft-drop-button');
    
    createBoard();
    resetGame();
    initNextPiece();
    drawBoard();
    
    startGame();
    
    document.addEventListener('keydown', handleKeyPress);
    
    function addClickAndTouchListener(element, handler) {
        if (element) {
            element.addEventListener('mousedown', function(e) {
                e.preventDefault();
                addPressedEffect(this);
            });
            
            element.addEventListener('mouseup', function(e) {
                e.preventDefault();
                removePressedEffect(this);
                handler.call(this);
            });
            
            element.addEventListener('mouseleave', function() {
                removePressedEffect(this);
            });
            
            element.addEventListener('touchstart', function(e) {
                e.preventDefault();
                addPressedEffect(this);
            });
            
            element.addEventListener('touchend', function(e) {
                e.preventDefault();
                removePressedEffect(this);
                handler.call(this);
            });
        }
    }
    
    if (pauseButton) {
        addClickAndTouchListener(pauseButton, function() {
            togglePause();
        });
    }
    
    if (resumeButton) {
        addClickAndTouchListener(resumeButton, function() {
            togglePause();
            if (pauseModal) pauseModal.style.display = 'none';
        });
    }
    
    if (restartButton) {
        addClickAndTouchListener(restartButton, function() {
            resetGame();
            if (pauseModal) pauseModal.style.display = 'none';
            startGame();
        });
    }
    
    if (settingsModalButton) {
        addClickAndTouchListener(settingsModalButton, function() {
            window.location.href = 'settings.html';
        });
    }
    
    if (menuButton) {
        addClickAndTouchListener(menuButton, function() {
            window.location.href = '../index.html';
        });
    }
    
    function addControlListeners(element, startAction, endAction) {
        if (element) {
            element.addEventListener('mousedown', function(e) {
                e.preventDefault();
                startAction.call(this);
                addPressedEffect(this);
            });
            
            element.addEventListener('mouseup', function(e) {
                e.preventDefault();
                if (endAction) endAction.call(this);
                removePressedEffect(this);
            });
            
            element.addEventListener('mouseleave', function() {
                removePressedEffect(this);
            });
            
            element.addEventListener('touchstart', function(e) {
                e.preventDefault();
                startAction.call(this);
                addPressedEffect(this);
            });
            
            element.addEventListener('touchend', function(e) {
                e.preventDefault();
                if (endAction) endAction.call(this);
                removePressedEffect(this);
            });
        }
    }
    
    addControlListeners(leftButton, moveLeft);
    addControlListeners(rightButton, moveRight);
    addControlListeners(rotateButton, rotatePiece);
    addControlListeners(softDropButton, startSoftDrop, stopSoftDrop);
    
    document.addEventListener('mouseup', function() {
        if (leftButton) removePressedEffect(leftButton);
        if (rightButton) removePressedEffect(rightButton);
        if (rotateButton) removePressedEffect(rotateButton);
        stopSoftDrop();
    });
    
    const mobileControls = document.querySelector('.mobile-controls');
    if (mobileControls) {
        mobileControls.addEventListener('contextmenu', function(e) {
            e.preventDefault();
        });
    }
}

function createBoard() {
    if (boardElement) boardElement.innerHTML = '';
    board = Array.from(Array(ROWS), () => Array(COLS).fill(EMPTY));
    
    if (boardElement) {
        const blockContainer = document.createElement('div');
        blockContainer.className = 'block-container';
        blockContainer.style.position = 'relative';
        blockContainer.style.width = '100%';
        blockContainer.style.height = '100%';
        boardElement.appendChild(blockContainer);
        
        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.id = `cell-${y}-${x}`;
                cell.style.position = 'absolute';
                cell.style.width = `calc(100% / ${COLS} - 2px)`;
                cell.style.height = `calc(100% / ${ROWS} - 2px)`;
                cell.style.left = `calc(${x} * 100% / ${COLS} + 1px)`;
                cell.style.top = `calc(${y} * 100% / ${ROWS} + 1px)`;
                blockContainer.appendChild(cell);
            }
        }
    }
}

function initNextPiece() {
    if (nextPieceElement) nextPieceElement.innerHTML = '';
    
    if (nextPieceElement) {
        const blockContainer = document.createElement('div');
        blockContainer.className = 'next-piece-container';
        blockContainer.style.position = 'relative';
        blockContainer.style.width = '100%';
        blockContainer.style.height = '100%';
        nextPieceElement.appendChild(blockContainer);
        
        for (let y = 0; y < 4; y++) {
            for (let x = 0; x < 4; x++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.id = `next-${y}-${x}`;
                cell.style.position = 'absolute';
                cell.style.width = `calc(100% / 6 - 2px)`;
                cell.style.height = `calc(100% / 6 - 2px)`;
                cell.style.left = `calc(${x} * 100% / 6 + 1px + 100% / 12)`;
                cell.style.top = `calc(${y} * 100% / 6 + 1px + 100% / 12)`;
                blockContainer.appendChild(cell);
            }
        }
    }
}

function resetGame() {
    stopSoftDrop();
    
    loadGameSettings();
    
    applyDifficulty();
    
    board = Array.from(Array(ROWS), () => Array(COLS).fill(EMPTY));
    
    score = 0;
    level = 1;
    linesClearedTotal = 0;
    gameOver = false;
    paused = false;
    
    updateScore();
    
    nextPiece = createPiece();
    createNewPiece();
    
    if (pauseButton) {
        pauseButton.disabled = true;
        pauseButton.textContent = "JEDA";
    }
    
    drawBoard();
}

function createPiece() {
    const rand = Math.floor(Math.random() * 7) + 1;
    return {
        shape: SHAPES[rand],
        color: COLORS[rand],
        type: rand,
        pos: {x: Math.floor(COLS / 2) - 1, y: 0}
    };
}

function createNewPiece() {
    currentPiece = nextPiece;
    nextPiece = createPiece();
    drawNextPiece();
    
    if (checkCollision()) {
        gameOver = true;
        if (pauseButton) pauseButton.disabled = true;
        if (gameLoop) {
            cancelAnimationFrame(gameLoop);
        }
        
        const gameOverAlert = document.createElement('div');
        gameOverAlert.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.8); display: flex; justify-content: center; align-items: center; z-index: 1000;">
                <div style="background: linear-gradient(135deg, #0f0c29, #302b63); padding: 30px; border-radius: 15px; border: 2px solid #4cc9f0; text-align: center; max-width: 300px; width: 80%; box-shadow: 0 0 30px rgba(0, 247, 255, 0.5);">
                    <h2 style="color: #00f7ff; margin-top: 0; margin-bottom: 20px; font-size: 1.8rem;">PERMAINAN SELESAI!</h2>
                    <p style="font-size: 1.2rem; margin-bottom: 10px;">Skor: <span style="color: #4cc9f0; font-weight: bold;">${score}</span></p>
                    <p style="font-size: 1.2rem; margin-bottom: 20px;">Level: <span style="color: #4cc9f0; font-weight: bold;">${level}</span></p>
                    <button id="restart-game-button" style="background: linear-gradient(to bottom, #4cc9f0, #4361ee); color: white; border: none; padding: 12px 20px; border-radius: 8px; font-size: 1rem; font-weight: bold; cursor: pointer; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3); transition: all 0.2s ease; width: 100%; margin-bottom: 10px;">MAIN LAGI</button>
                    <button id="back-to-menu-button" style="background: linear-gradient(to bottom, #6c757d, #495057); color: white; border: none; padding: 12px 20px; border-radius: 8px; font-size: 1rem; font-weight: bold; cursor: pointer; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3); transition: all 0.2s ease; width: 100%;">MENU UTAMA</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(gameOverAlert);
        
        const restartButton = document.getElementById('restart-game-button');
        const backButton = document.getElementById('back-to-menu-button');
        
        function addClickAndTouchListener(element, handler) {
            if (element) {
                element.addEventListener('mousedown', function(e) {
                    e.preventDefault();
                    element.style.transform = 'translateY(2px)';
                    element.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.3)';
                    element.style.background = 'linear-gradient(to bottom, #3aa8d0, #3551c0)';
                });
                
                element.addEventListener('mouseup', function(e) {
                    e.preventDefault();
                    element.style.transform = '';
                    element.style.boxShadow = '';
                    element.style.background = '';
                    handler.call(this);
                });
                
                element.addEventListener('mouseleave', function() {
                    element.style.transform = '';
                    element.style.boxShadow = '';
                    element.style.background = '';
                });
                
                element.addEventListener('touchstart', function(e) {
                    e.preventDefault();
                    element.style.transform = 'translateY(2px)';
                    element.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.3)';
                    element.style.background = 'linear-gradient(to bottom, #3aa8d0, #3551c0)';
                });
                
                element.addEventListener('touchend', function(e) {
                    e.preventDefault();
                    element.style.transform = '';
                    element.style.boxShadow = '';
                    element.style.background = '';
                    handler.call(this);
                });
            }
        }
        
        if (restartButton) {
            addClickAndTouchListener(restartButton, function() {
                document.body.removeChild(gameOverAlert);
                resetGame();
                startGame();
            });
        }
        
        if (backButton) {
            addClickAndTouchListener(backButton, function() {
                window.location.href = '../index.html';
            });
        }
        
        return;
    }
    
    drawBoard();
}

function drawNextPiece() {
    for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
            const cell = document.getElementById(`next-${y}-${x}`);
            if (cell) {
                cell.className = 'cell';
            }
        }
    }
    
    if (nextPiece) {
        const shape = nextPiece.shape;
        const offsetX = Math.floor((4 - shape[0].length) / 2);
        const offsetY = Math.floor((4 - shape.length) / 2);
        
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] !== EMPTY) {
                    const cellY = y + offsetY;
                    const cellX = x + offsetX;
                    if (cellY >= 0 && cellY < 4 && cellX >= 0 && cellX < 4) {
                        const cell = document.getElementById(`next-${cellY}-${cellX}`);
                        if (cell) {
                            cell.classList.add('filled');
                        }
                    }
                }
            }
        }
    }
}

function drawBoard() {
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            const cell = document.getElementById(`cell-${y}-${x}`);
            if (cell) {
                cell.className = 'cell';
                if (board[y][x]) {
                    cell.classList.add('filled');
                }
            }
        }
    }
    
    if (currentPiece && !gameOver) {
        const shape = currentPiece.shape;
        const pos = currentPiece.pos;
        
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] !== EMPTY) {
                    const boardY = pos.y + y;
                    const boardX = pos.x + x;
                    
                    if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
                        const cell = document.getElementById(`cell-${boardY}-${boardX}`);
                        if (cell) {
                            cell.classList.add('filled');
                        }
                    }
                }
            }
        }
    }
}

function moveLeft() {
    if (gameOver || paused || !currentPiece) return;
    
    currentPiece.pos.x -= 1;
    
    if (checkCollision()) {
        currentPiece.pos.x += 1;
        return false;
    }
    
    drawBoard();
    return true;
}

function moveRight() {
    if (gameOver || paused || !currentPiece) return;
    
    currentPiece.pos.x += 1;
    
    if (checkCollision()) {
        currentPiece.pos.x -= 1;
        return false;
    }
    
    drawBoard();
    return true;
}

function moveDown() {
    if (gameOver || paused || !currentPiece) return;
    
    currentPiece.pos.y += 1;
    
    if (checkCollision()) {
        currentPiece.pos.y -= 1;
        lockPiece();
        clearLines();
        createNewPiece();
        return false;
    }
    
    drawBoard();
    return true;
}

function startSoftDrop() {
    if (gameOver || paused || !currentPiece) return;
    
    isSoftDropping = true;
    
    if (softDropInterval) {
        clearInterval(softDropInterval);
    }
    
    softDropInterval = setInterval(function() {
        if (isSoftDropping) {
            moveDown();
        }
    }, 50);
}

function stopSoftDrop() {
    isSoftDropping = false;
    
    if (softDropInterval) {
        clearInterval(softDropInterval);
        softDropInterval = null;
    }
}

function rotatePiece() {
    if (gameOver || paused || !currentPiece) return;
    
    const originalShape = currentPiece.shape;
    const rows = originalShape.length;
    const cols = originalShape[0].length;
    
    const rotated = Array.from(Array(cols), () => Array(rows).fill(0));
    
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            rotated[x][rows - 1 - y] = originalShape[y][x];
        }
    }
    
    const originalShapeRef = currentPiece.shape;
    currentPiece.shape = rotated;
    
    if (checkCollision()) {
        currentPiece.shape = originalShapeRef;
        return;
    }
    
    drawBoard();
}

function hardDrop() {
    if (gameOver || paused || !currentPiece) return;
    
    while (moveDown()) {
    }
}

function checkCollision() {
    if (!currentPiece) return false;
    
    const shape = currentPiece.shape;
    const pos = currentPiece.pos;
    
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x] !== EMPTY) {
                const boardY = pos.y + y;
                const boardX = pos.x + x;
                
                if (
                    boardX < 0 || 
                    boardX >= COLS || 
                    boardY >= ROWS ||
                    (boardY >= 0 && board[boardY][boardX] !== EMPTY)
                ) {
                    return true;
                }
            }
        }
    }
    
    return false;
}

function lockPiece() {
    if (!currentPiece) return;
    
    const shape = currentPiece.shape;
    const pos = currentPiece.pos;
    
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x] !== EMPTY) {
                const boardY = pos.y + y;
                const boardX = pos.x + x;
                
                if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
                    board[boardY][boardX] = currentPiece.type;
                }
            }
        }
    }
}

function clearLines() {
    let linesCleared = 0;
    
    for (let y = ROWS - 1; y >= 0; y--) {
        let complete = true;
        for (let x = 0; x < COLS; x++) {
            if (board[y][x] === EMPTY) {
                complete = false;
                break;
            }
        }
        
        if (complete) {
            board.splice(y, 1);
            board.unshift(Array(COLS).fill(EMPTY));
            linesCleared++;
            y++;
        }
    }
    
    if (linesCleared > 0) {
        if (linesCleared === 1) {
            score += 10 * level;
        } else if (linesCleared === 2) {
            score += 15 * level;
        } else if (linesCleared === 3) {
            score += 20 * level;
        } else if (linesCleared === 4) {
            score += 25 * level;
        }
        
        linesClearedTotal += linesCleared;
        
        let linesForNextLevel = level * 10;
        if (linesClearedTotal >= linesForNextLevel) {
            level++;
            dropInterval = Math.max(100, 1000 - (level - 1) * 30);
            
            if (boardElement) {
                boardElement.classList.add('level-up');
                setTimeout(() => {
                    if (boardElement) boardElement.classList.remove('level-up');
                }, 300);
            }
        }
        
        updateScore();
    }
}

function updateScore() {
    if (scoreElement) scoreElement.textContent = score;
    if (levelElement) levelElement.textContent = level;
}

function handleKeyPress(event) {
    if (gameOver) return;
    
    switch (event.keyCode) {
        case 37:
            moveLeft();
            break;
        case 39:
            moveRight();
            break;
        case 40:
            startSoftDrop();
            break;
        case 38:
            rotatePiece();
            break;
        case 32:
            hardDrop();
            break;
        case 80:
            togglePause();
            event.preventDefault();
            break;
    }
}

document.addEventListener('keyup', function(event) {
    if (event.keyCode === 40) {
        stopSoftDrop();
    }
});

function update(time = 0) {
    if (gameOver) return;
    
    const deltaTime = time - lastTime;
    lastTime = time;
    
    if (!paused && !isSoftDropping) {
        dropCounter += deltaTime;
        if (dropCounter > dropInterval) {
            moveDown();
            dropCounter = 0;
        }
    }
    
    drawBoard();
    gameLoop = requestAnimationFrame(update);
}

function startGame() {
    if (gameOver) {
        resetGame();
    }
    
    gameOver = false;
    paused = false;
    if (pauseButton) {
        pauseButton.disabled = false;
        pauseButton.textContent = "JEDA";
    }
    
    lastTime = 0;
    dropCounter = 0;
    
    if (!currentPiece) {
        nextPiece = createPiece();
        createNewPiece();
    }
    
    if (gameLoop) {
        cancelAnimationFrame(gameLoop);
    }
    
    gameLoop = requestAnimationFrame(update);
}

function togglePause() {
    if (gameOver) return;
    
    paused = !paused;
    
    if (paused) {
        stopSoftDrop();
    }
    
    if (paused) {
        if (pauseModal) pauseModal.style.display = 'flex';
        if (pauseButton) pauseButton.textContent = "LANJUT";
    } else {
        if (pauseModal) pauseModal.style.display = 'none';
        if (pauseButton) pauseButton.textContent = "JEDA";
    }
}

function addPressedEffect(button) {
    if (button) {
        button.classList.add('pressed');
    }
}

function removePressedEffect(button) {
    if (button) {
        button.classList.remove('pressed');
    }
}

function loadGameSettings() {
    const savedSettings = localStorage.getItem('tetrisSettings');
    
    if (savedSettings) {
        gameSettings = JSON.parse(savedSettings);
    }
}

function applyDifficulty() {
    switch(gameSettings.difficulty) {
        case 'easy':
            dropInterval = 1500;
            break;
        case 'hard':
            dropInterval = 500;
            break;
        case 'medium':
        default:
            dropInterval = 1000;
            break;
    }
}

function applyTheme() {
    const body = document.body;
    
    body.classList.remove('theme-default', 'theme-dark', 'theme-colorful');
    
    body.classList.add(`theme-${gameSettings.theme}`);
}

if (document.addEventListener) {
    document.addEventListener('DOMContentLoaded', init);
}

document.addEventListener('copy', function(e) {
    e.preventDefault();
});

document.addEventListener('cut', function(e) {
    e.preventDefault();
});

document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
});

document.addEventListener('scroll', function(e) {
    e.preventDefault();
    window.scrollTo(0, 0);
}, { passive: false });

document.addEventListener('touchstart', function(e) {
    if (e.touches.length > 1) {
        e.preventDefault();
    }
}, { passive: false });

document.addEventListener('touchmove', function(e) {
    e.preventDefault();
}, { passive: false });

document.addEventListener('touchend', function(e) {
    e.preventDefault();
}, { passive: false });

document.addEventListener('wheel', function(e) {
    e.preventDefault();
}, { passive: false });

document.addEventListener('keydown', function(e) {
    if ([32, 33, 34, 35, 36, 37, 38, 39, 40].includes(e.keyCode)) {
        e.preventDefault();
    }
}, false);