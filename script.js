// Глобальные переменные
let currentBoard = [];
let solutionBoard = [];
let startTime = null;
let timerInterval = null;
let difficulty = 'medium';

// Инициализация игры
document.addEventListener('DOMContentLoaded', function() {
    // Обработчики кнопок сложности
    document.querySelectorAll('.btn[data-difficulty]').forEach(button => {
        button.addEventListener('click', function() {
            difficulty = this.dataset.difficulty;
            generateSudoku();
        });
    });
    
    // Обработчики других кнопок
    document.getElementById('checkBtn').addEventListener('click', checkSolution);
    document.getElementById('resetBtn').addEventListener('click', resetGame);
    document.getElementById('hintBtn').addEventListener('click', giveHint);
    
    // Генерируем судоку по умолчанию
    generateSudoku();
});

// Генерация судоку
function generateSudoku() {
    // Останавливаем таймер
    if (timerInterval) clearInterval(timerInterval);
    
    // Сбрасываем сообщения
    document.getElementById('message').textContent = '';
    document.getElementById('message').className = 'message';
    
    // Генерируем новое судоку (упрощенная версия)
    const board = generateEmptyBoard();
    fillBoard(board);
    solutionBoard = JSON.parse(JSON.stringify(board));
    
    // Удаляем числа в зависимости от сложности
    const cellsToRemove = getCellsToRemove(difficulty);
    removeNumbers(board, cellsToRemove);
    
    currentBoard = board;
    
    // Отображаем доску
    renderBoard();
    
    // Запускаем таймер
    startTime = new Date();
    timerInterval = setInterval(updateTimer, 1000);
}

// Создание пустой доски 9×9
function generateEmptyBoard() {
    const board = [];
    for (let i = 0; i < 9; i++) {
        board.push(Array(9).fill(0));
    }
    return board;
}

// Заполнение доски (алгоритм обратного отслеживания)
function fillBoard(board) {
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) {
                // Перемешиваем числа для случайности
                shuffleArray(numbers);
                
                for (let num of numbers) {
                    if (isValid(board, row, col, num)) {
                        board[row][col] = num;
                        
                        if (fillBoard(board)) {
                            return true;
                        }
                        
                        board[row][col] = 0;
                    }
                }
                
                return false;
            }
        }
    }
    
    return true;
}

// Проверка валидности числа
function isValid(board, row, col, num) {
    // Проверка строки
    for (let i = 0; i < 9; i++) {
        if (board[row][i] === num) return false;
    }
    
    // Проверка столбца
    for (let i = 0; i < 9; i++) {
        if (board[i][col] === num) return false;
    }
    
    // Проверка блока 3×3
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[boxRow + i][boxCol + j] === num) return false;
        }
    }
    
    return true;
}

// Перемешивание массива (алгоритм Фишера-Йейтса)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Определение количества ячеек для удаления
function getCellsToRemove(difficulty) {
    const difficulties = {
        easy: 30,
        medium: 45,
        hard: 55,
        extreme: 65
    };
    return difficulties[difficulty] || 45;
}

// Удаление чисел с доски
function removeNumbers(board, count) {
    let cellsRemoved = 0;
    const positions = [];
    
    // Создаем список всех позиций
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            positions.push({row: i, col: j});
        }
    }
    
    // Перемешиваем и удаляем числа
    shuffleArray(positions);
    
    for (let pos of positions) {
        if (cellsRemoved >= count) break;
        
        const temp = board[pos.row][pos.col];
        board[pos.row][pos.col] = 0;
        
        // Проверяем, что решение остается уникальным
        if (countSolutions(JSON.parse(JSON.stringify(board))) === 1) {
            cellsRemoved++;
        } else {
            board[pos.row][pos.col] = temp;
        }
    }
}

// Подсчет количества решений (для проверки уникальности)
function countSolutions(board) {
    let count = 0;
    
    function solve() {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    for (let num = 1; num <= 9; num++) {
                        if (isValid(board, row, col, num)) {
                            board[row][col] = num;
                            solve();
                            board[row][col] = 0;
                        }
                    }
                    return;
                }
            }
        }
        count++;
    }
    
    solve();
    return count;
}

// Отображение доски
function renderBoard() {
    const grid = document.getElementById('sudokuGrid');
    grid.innerHTML = '';
    
    for (let i = 0; i < 9; i++) {
        const row = document.createElement('tr');
        
        for (let j = 0; j < 9; j++) {
            const cell = document.createElement('td');
            
            if (currentBoard[i][j] === 0) {
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'cell';
                input.dataset.row = i;
                input.dataset.col = j;
                input.maxLength = 1;
                
                // Обработчик ввода
                input.addEventListener('input', function(e) {
                    let value = e.target.value;
                    
                    // Разрешаем только цифры 1-9
                    if (!/^[1-9]$/.test(value)) {
                        e.target.value = '';
                        return;
                    }
                    
                    const row = parseInt(e.target.dataset.row);
                    const col = parseInt(e.target.dataset.col);
                    currentBoard[row][col] = parseInt(value);
                    
                    // Проверяем валидность
                    checkCellValidity(row, col);
                });
                
                // Обработчик нажатия клавиш
                input.addEventListener('keydown', function(e) {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || 
                        e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                        e.preventDefault();
                        navigateCells(e.key, parseInt(e.target.dataset.row), parseInt(e.target.dataset.col));
                    }
                });
                
                cell.appendChild(input);
            } else {
                cell.textContent = currentBoard[i][j];
                cell.className = 'cell readonly';
            }
            
            row.appendChild(cell);
        }
        
        grid.appendChild(row);
    }
}

// Навигация по ячейкам стрелками
function navigateCells(direction, currentRow, currentCol) {
    let newRow = currentRow;
    let newCol = currentCol;
    
    switch(direction) {
        case 'ArrowUp':
            newRow = Math.max(0, currentRow - 1);
            break;
        case 'ArrowDown':
            newRow = Math.min(8, currentRow + 1);
            break;
        case 'ArrowLeft':
            newCol = Math.max(0, currentCol - 1);
            break;
        case 'ArrowRight':
            newCol = Math.min(8, currentCol + 1);
            break;
    }
    
    // Находим следующую редактируемую ячейку
    const inputs = document.querySelectorAll('.cell:not(.readonly)');
    for (let input of inputs) {
        if (parseInt(input.dataset.row) === newRow && parseInt(input.dataset.col) === newCol) {
            input.focus();
            return;
        }
    }
}

// Проверка валидности ячейки
function checkCellValidity(row, col) {
    const value = currentBoard[row][col];
    const input = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
    
    if (input) {
        // Убираем предыдущие ошибки
        input.classList.remove('error');
        
        if (value !== 0) {
            // Проверяем, совпадает ли с решением
            if (value !== solutionBoard[row][col]) {
                input.classList.add('error');
            }
        }
    }
}

// Проверка решения
function checkSolution() {
    let isComplete = true;
    let hasErrors = false;
    
    // Проверяем все ячейки
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (currentBoard[i][j] === 0) {
                isComplete = false;
            } else if (currentBoard[i][j] !== solutionBoard[i][j]) {
                hasErrors = true;
                const input = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
                if (input) {
                    input.classList.add('error');
                }
            } else {
                const input = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
                if (input) {
                    input.classList.remove('error');
                }
            }
        }
    }
    
    // Показываем сообщение
    const messageEl = document.getElementById('message');
    
    if (hasErrors) {
        messageEl.textContent = 'Есть ошибки! Проверьте выделенные ячейки.';
        messageEl.className = 'message error';
    } else if (!isComplete) {
        messageEl.textContent = 'Заполните все ячейки!';
        messageEl.className = 'message error';
    } else {
        // Останавливаем таймер
        clearInterval(timerInterval);
        
        messageEl.textContent = 'Поздравляем! Вы решили судоку!';
        messageEl.className = 'message success';
        
        // Показываем время
        const endTime = new Date();
        const timeTaken = Math.floor((endTime - startTime) / 1000);
        const minutes = Math.floor(timeTaken / 60);
        const seconds = timeTaken % 60;
        
        setTimeout(() => {
            alert(`Вы решили судоку за ${minutes} минут ${seconds} секунд!`);
        }, 500);
    }
}

// Сброс игры
function resetGame() {
    // Очищаем только пустые ячейки
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (currentBoard[i][j] !== solutionBoard[i][j]) {
                currentBoard[i][j] = 0;
                const input = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
                if (input) {
                    input.value = '';
                    input.classList.remove('error');
                }
            }
        }
    }
    
    // Сбрасываем сообщения
    document.getElementById('message').textContent = '';
    document.getElementById('message').className = 'message';
}

// Подсказка
function giveHint() {
    // Находим первую пустую ячейку
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (currentBoard[i][j] === 0) {
                currentBoard[i][j] = solutionBoard[i][j];
                
                const input = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
                if (input) {
                    input.value = solutionBoard[i][j];
                    input.classList.remove('error');
                    input.readOnly = true;
                    input.style.backgroundColor = 'rgba(76, 175, 80, 0.3)';
                }
                
                // Показываем сообщение
                const messageEl = document.getElementById('message');
                messageEl.textContent = 'Подсказка использована!';
                messageEl.className = 'message success';
                
                return;
            }
        }
    }
}

// Обновление таймера
function updateTimer() {
    if (!startTime) return;
    
    const now = new Date();
    const elapsed = Math.floor((now - startTime) / 1000);
    
    const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
    const seconds = (elapsed % 60).toString().padStart(2, '0');
    
    document.getElementById('timer').textContent = `${minutes}:${seconds}`;
}