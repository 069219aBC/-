class SudokuGame {
    constructor() {
        this.board = Array(9).fill().map(() => Array(9).fill(0));
        this.solution = Array(9).fill().map(() => Array(9).fill(0));
        this.userBoard = Array(9).fill().map(() => Array(9).fill(0));
        this.selectedCell = null;
        this.startTime = null;
        this.timerInterval = null;
        this.isGameActive = false;
        
        this.difficultyLevels = {
            easy: 35,
            medium: 45,
            hard: 55
        };
        
        this.initializeGame();
    }

    initializeGame() {
        this.createBoard();
        this.setupEventListeners();
        this.startNewGame();
    }

    createBoard() {
        const boardElement = document.getElementById('sudoku-board');
        boardElement.innerHTML = '';
        
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                boardElement.appendChild(cell);
            }
        }
    }

    setupEventListeners() {
        // 单元格点击事件
        document.getElementById('sudoku-board').addEventListener('click', (e) => {
            if (e.target.classList.contains('cell')) {
                this.selectCell(parseInt(e.target.dataset.row), parseInt(e.target.dataset.col));
            }
        });

        // 数字按钮事件
        document.querySelectorAll('.number-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const number = parseInt(e.target.dataset.number);
                if (this.selectedCell) {
                    if (number === 0) {
                        this.clearCell();
                    } else {
                        this.fillCell(number);
                    }
                }
            });
        });

        // 键盘输入
        document.addEventListener('keydown', (e) => {
            if (!this.selectedCell || !this.isGameActive) return;
            
            const key = e.key;
            if (key >= '1' && key <= '9') {
                this.fillCell(parseInt(key));
            } else if (key === 'Backspace' || key === 'Delete' || key === '0') {
                this.clearCell();
            } else if (key === 'ArrowUp' && this.selectedCell.row > 0) {
                this.selectCell(this.selectedCell.row - 1, this.selectedCell.col);
            } else if (key === 'ArrowDown' && this.selectedCell.row < 8) {
                this.selectCell(this.selectedCell.row + 1, this.selectedCell.col);
            } else if (key === 'ArrowLeft' && this.selectedCell.col > 0) {
                this.selectCell(this.selectedCell.row, this.selectedCell.col - 1);
            } else if (key === 'ArrowRight' && this.selectedCell.col < 8) {
                this.selectCell(this.selectedCell.row, this.selectedCell.col + 1);
            }
        });

        // 控制按钮事件
        document.getElementById('new-game').addEventListener('click', () => {
            this.startNewGame();
        });

        document.getElementById('check-solution').addEventListener('click', () => {
            this.checkSolution();
        });

        document.getElementById('solve-puzzle').addEventListener('click', () => {
            this.solvePuzzle();
        });

        document.getElementById('reset-game').addEventListener('click', () => {
            this.resetGame();
        });

        // 难度选择
        document.getElementById('difficulty').addEventListener('change', () => {
            this.startNewGame();
        });
    }

    selectCell(row, col) {
        // 取消之前选中的单元格
        if (this.selectedCell) {
            const prevCell = document.querySelector(`[data-row="${this.selectedCell.row}"][data-col="${this.selectedCell.col}"]`);
            prevCell.classList.remove('selected');
        }

        // 选择新单元格
        this.selectedCell = { row, col };
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        cell.classList.add('selected');
    }

    fillCell(number) {
        if (!this.selectedCell || !this.isGameActive) return;
        
        const { row, col } = this.selectedCell;
        
        // 检查是否是固定单元格
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (cell.classList.contains('fixed')) return;
        
        // 检查输入是否有效
        if (this.isValidMove(row, col, number)) {
            this.userBoard[row][col] = number;
            cell.textContent = number;
            cell.classList.remove('error');
            
            // 检查游戏是否完成
            if (this.isGameComplete()) {
                this.gameComplete();
            }
        } else {
            cell.textContent = number;
            cell.classList.add('error');
        }
    }

    clearCell() {
        if (!this.selectedCell || !this.isGameActive) return;
        
        const { row, col } = this.selectedCell;
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        
        if (!cell.classList.contains('fixed')) {
            this.userBoard[row][col] = 0;
            cell.textContent = '';
            cell.classList.remove('error');
        }
    }

    isValidMove(row, col, number) {
        // 检查行
        for (let i = 0; i < 9; i++) {
            if (this.userBoard[row][i] === number && i !== col) return false;
        }
        
        // 检查列
        for (let i = 0; i < 9; i++) {
            if (this.userBoard[i][col] === number && i !== row) return false;
        }
        
        // 检查3x3宫格
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        for (let i = startRow; i < startRow + 3; i++) {
            for (let j = startCol; j < startCol + 3; j++) {
                if (this.userBoard[i][j] === number && (i !== row || j !== col)) return false;
            }
        }
        
        return true;
    }

    isGameComplete() {
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (this.userBoard[i][j] === 0 || this.userBoard[i][j] !== this.solution[i][j]) {
                    return false;
                }
            }
        }
        return true;
    }

    startNewGame() {
        this.stopTimer();
        this.generatePuzzle();
        this.renderBoard();
        this.startTimer();
        this.isGameActive = true;
        this.showMessage('新游戏开始！祝你好运！', 'info');
    }

    generatePuzzle() {
        // 生成完整解
        this.generateSolution();
        
        // 复制解决方案
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                this.userBoard[i][j] = this.solution[i][j];
            }
        }
        
        // 根据难度移除数字
        const difficulty = document.getElementById('difficulty').value;
        const cellsToRemove = this.difficultyLevels[difficulty];
        
        let removed = 0;
        while (removed < cellsToRemove) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);
            
            if (this.userBoard[row][col] !== 0) {
                this.userBoard[row][col] = 0;
                removed++;
            }
        }
        
        // 保存初始棋盘状态
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                this.board[i][j] = this.userBoard[i][j];
            }
        }
    }

    generateSolution() {
        // 清空棋盘
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                this.solution[i][j] = 0;
            }
        }
        
        // 使用回溯算法生成解
        this.solve(this.solution);
    }

    solve(board) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                    
                    for (let num of numbers) {
                        if (this.isValidNumber(board, row, col, num)) {
                            board[row][col] = num;
                            
                            if (this.solve(board)) {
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

    isValidNumber(board, row, col, num) {
        // 检查行
        for (let i = 0; i < 9; i++) {
            if (board[row][i] === num) return false;
        }
        
        // 检查列
        for (let i = 0; i < 9; i++) {
            if (board[i][col] === num) return false;
        }
        
        // 检查3x3宫格
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        for (let i = startRow; i < startRow + 3; i++) {
            for (let j = startCol; j < startCol + 3; j++) {
                if (board[i][j] === num) return false;
            }
        }
        
        return true;
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    renderBoard() {
        const cells = document.querySelectorAll('.cell');
        
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            const value = this.userBoard[row][col];
            
            cell.textContent = value || '';
            cell.className = 'cell';
            
            if (value !== 0 && this.board[row][col] !== 0) {
                cell.classList.add('fixed');
            }
            
            if (this.selectedCell && this.selectedCell.row === row && this.selectedCell.col === col) {
                cell.classList.add('selected');
            }
        });
    }

    startTimer() {
        this.startTime = new Date();
        this.timerInterval = setInterval(() => {
            const currentTime = new Date();
            const elapsedTime = Math.floor((currentTime - this.startTime) / 1000);
            const minutes = Math.floor(elapsedTime / 60).toString().padStart(2, '0');
            const seconds = (elapsedTime % 60).toString().padStart(2, '0');
            document.getElementById('timer').textContent = `${minutes}:${seconds}`;
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    checkSolution() {
        if (!this.isGameActive) return;
        
        let hasErrors = false;
        
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                const cell = document.querySelector(`[data-row="${i}"][data-col="${j}"]`);
                
                if (this.userBoard[i][j] !== 0 && this.userBoard[i][j] !== this.solution[i][j]) {
                    cell.classList.add('error');
                    hasErrors = true;
                } else {
                    cell.classList.remove('error');
                }
            }
        }
        
        if (hasErrors) {
            this.showMessage('答案中有错误，请检查！', 'error');
        } else {
            this.showMessage('恭喜！答案完全正确！', 'success');
        }
    }

    solvePuzzle() {
        if (!this.isGameActive) return;
        
        this.stopTimer();
        this.isGameActive = false;
        
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                this.userBoard[i][j] = this.solution[i][j];
            }
        }
        
        this.renderBoard();
        this.showMessage('已显示完整答案！', 'info');
    }

    resetGame() {
        if (!this.isGameActive) return;
        
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                this.userBoard[i][j] = this.board[i][j];
            }
        }
        
        this.renderBoard();
        this.showMessage('游戏已重置！', 'info');
    }

    gameComplete() {
        this.stopTimer();
        this.isGameActive = false;
        
        const elapsedTime = Math.floor((new Date() - this.startTime) / 1000);
        const minutes = Math.floor(elapsedTime / 60);
        const seconds = elapsedTime % 60;
        
        this.showMessage(`恭喜！你完成了数独！用时：${minutes}分${seconds}秒`, 'success');
    }

    showMessage(text, type) {
        const messageElement = document.getElementById('message');
        messageElement.textContent = text;
        messageElement.className = `message ${type}`;
        
        setTimeout(() => {
            messageElement.className = 'message';
        }, 3000);
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
});
