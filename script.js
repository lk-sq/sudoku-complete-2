class SudokuGame {
    constructor() {
        this.grid = Array(9).fill().map(() => Array(9).fill(0));
        this.solution = Array(9).fill().map(() => Array(9).fill(0));
        this.selectedCell = null;
        this.gameWon = false;
        
        this.initializeGame();
        this.bindEvents();
    }
    
    initializeGame() {
        this.createGrid();
        this.generatePuzzle();
        this.renderGrid();
    }
    
    createGrid() {
        const gridContainer = document.getElementById('sudoku-grid');
        gridContainer.innerHTML = '';
        
        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            cell.addEventListener('click', () => this.selectCell(i));
            gridContainer.appendChild(cell);
        }
    }
    
    generatePuzzle() {
        // Generate a complete solution
        this.generateSolution();
        this.solution = this.grid.map(row => [...row]);
        
        // Remove numbers to create puzzle (difficulty: ~40-50 empty cells)
        const emptyCells = 45;
        let removed = 0;
        
        while (removed < emptyCells) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);
            
            if (this.grid[row][col] !== 0) {
                this.grid[row][col] = 0;
                removed++;
            }
        }
    }
    
    generateSolution() {
        // Clear the grid
        this.grid = Array(9).fill().map(() => Array(9).fill(0));
        
        // Fill diagonal 3x3 boxes first (they don't affect each other)
        this.fillDiagonalBoxes();
        
        // Fill remaining cells using backtracking
        this.solveRemaining(0, 0);
    }
    
    fillDiagonalBoxes() {
        for (let i = 0; i < 9; i += 3) {
            this.fillBox(i, i);
        }
    }
    
    fillBox(row, col) {
        const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        this.shuffleArray(numbers);
        
        let index = 0;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                this.grid[row + i][col + j] = numbers[index++];
            }
        }
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
    
    solveRemaining(row, col) {
        if (col === 9) {
            row++;
            col = 0;
        }
        
        if (row === 9) {
            return true;
        }
        
        if (this.grid[row][col] !== 0) {
            return this.solveRemaining(row, col + 1);
        }
        
        for (let num = 1; num <= 9; num++) {
            if (this.isValidMove(row, col, num)) {
                this.grid[row][col] = num;
                if (this.solveRemaining(row, col + 1)) {
                    return true;
                }
                this.grid[row][col] = 0;
            }
        }
        
        return false;
    }
    
    isValidMove(row, col, num) {
        // Check row
        for (let x = 0; x < 9; x++) {
            if (this.grid[row][x] === num) return false;
        }
        
        // Check column
        for (let x = 0; x < 9; x++) {
            if (this.grid[x][col] === num) return false;
        }
        
        // Check 3x3 box
        const startRow = row - row % 3;
        const startCol = col - col % 3;
        
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (this.grid[i + startRow][j + startCol] === num) return false;
            }
        }
        
        return true;
    }
    
    selectCell(index) {
        if (this.gameWon) return;
        
        const row = Math.floor(index / 9);
        const col = index % 9;
        
        // Don't allow selection of given cells
        if (this.solution[row][col] !== 0 && this.grid[row][col] === this.solution[row][col]) {
            return;
        }
        
        // Remove previous selection
        if (this.selectedCell !== null) {
            const prevCell = document.querySelector(`[data-index="${this.selectedCell}"]`);
            prevCell.classList.remove('selected');
        }
        
        // Select new cell
        this.selectedCell = index;
        const cell = document.querySelector(`[data-index="${index}"]`);
        cell.classList.add('selected');
    }
    
    inputNumber(num) {
        if (this.selectedCell === null || this.gameWon) return;
        
        const row = Math.floor(this.selectedCell / 9);
        const col = this.selectedCell % 9;
        
        // Don't allow input on given cells
        if (this.solution[row][col] !== 0 && this.grid[row][col] === this.solution[row][col]) {
            return;
        }
        
        this.grid[row][col] = num;
        this.renderGrid();
        this.checkWin();
    }
    
    clearCell() {
        if (this.selectedCell === null || this.gameWon) return;
        
        const row = Math.floor(this.selectedCell / 9);
        const col = this.selectedCell % 9;
        
        // Don't allow clearing given cells
        if (this.solution[row][col] !== 0 && this.grid[row][col] === this.solution[row][col]) {
            return;
        }
        
        this.grid[row][col] = 0;
        this.renderGrid();
    }
    
    renderGrid() {
        for (let i = 0; i < 81; i++) {
            const row = Math.floor(i / 9);
            const col = i % 9;
            const cell = document.querySelector(`[data-index="${i}"]`);
            const value = this.grid[row][col];
            
            // Clear all classes
            cell.className = 'cell';
            cell.textContent = value || '';
            
            // Add appropriate classes
            if (value === this.solution[row][col] && this.solution[row][col] !== 0) {
                cell.classList.add('given');
            } else if (value !== 0) {
                cell.classList.add('user-input');
            }
            
            // Add error highlighting
            if (value !== 0 && !this.isValidMove(row, col, value)) {
                cell.classList.add('error');
            }
        }
    }
    
    checkWin() {
        // Check if all cells are filled and valid
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.grid[row][col] === 0 || !this.isValidMove(row, col, this.grid[row][col])) {
                    return;
                }
            }
        }
        
        this.gameWon = true;
        this.showMessage('Congratulations! You solved the puzzle!', 'success');
        
        // Remove selection
        if (this.selectedCell !== null) {
            const cell = document.querySelector(`[data-index="${this.selectedCell}"]`);
            cell.classList.remove('selected');
            this.selectedCell = null;
        }
    }
    
    checkSolution() {
        let errors = 0;
        
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.grid[row][col] !== 0 && !this.isValidMove(row, col, this.grid[row][col])) {
                    errors++;
                }
            }
        }
        
        if (errors === 0) {
            this.showMessage('No errors found! Keep going!', 'info');
        } else {
            this.showMessage(`Found ${errors} error(s). Check the red cells.`, 'error');
        }
    }
    
    solvePuzzle() {
        this.grid = this.solution.map(row => [...row]);
        this.renderGrid();
        this.showMessage('Puzzle solved!', 'info');
        this.gameWon = true;
    }
    
    newGame() {
        this.gameWon = false;
        this.selectedCell = null;
        this.generatePuzzle();
        this.renderGrid();
        this.showMessage('New game started!', 'info');
    }
    
    showMessage(text, type) {
        const messageEl = document.getElementById('message');
        messageEl.textContent = text;
        messageEl.className = `message ${type}`;
        
        // Clear message after 3 seconds
        setTimeout(() => {
            messageEl.textContent = '';
            messageEl.className = 'message';
        }, 3000);
    }
    
    bindEvents() {
        // Number pad buttons
        document.querySelectorAll('.num-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.dataset.number);
                this.inputNumber(num);
            });
        });
        
        // Control buttons
        document.getElementById('newGame').addEventListener('click', () => this.newGame());
        document.getElementById('checkSolution').addEventListener('click', () => this.checkSolution());
        document.getElementById('solvePuzzle').addEventListener('click', () => this.solvePuzzle());
        document.getElementById('clearCell').addEventListener('click', () => this.clearCell());
        
        // Keyboard input
        document.addEventListener('keydown', (e) => {
            if (this.selectedCell === null || this.gameWon) return;
            
            if (e.key >= '1' && e.key <= '9') {
                this.inputNumber(parseInt(e.key));
            } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
                this.clearCell();
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || 
                      e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                this.handleArrowKeys(e.key);
            }
        });
    }
    
    handleArrowKeys(key) {
        if (this.selectedCell === null) return;
        
        let newIndex = this.selectedCell;
        const row = Math.floor(this.selectedCell / 9);
        const col = this.selectedCell % 9;
        
        switch (key) {
            case 'ArrowUp':
                if (row > 0) newIndex = this.selectedCell - 9;
                break;
            case 'ArrowDown':
                if (row < 8) newIndex = this.selectedCell + 9;
                break;
            case 'ArrowLeft':
                if (col > 0) newIndex = this.selectedCell - 1;
                break;
            case 'ArrowRight':
                if (col < 8) newIndex = this.selectedCell + 1;
                break;
        }
        
        if (newIndex !== this.selectedCell) {
            this.selectCell(newIndex);
        }
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
});
