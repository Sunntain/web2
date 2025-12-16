class TicTacToeWidget {
    constructor() {
        this.games = new Map();
        console.log('TicTacToeWidget инициализирован');
    }

    initialize(widgetId) {
        this.games.set(widgetId, {
            board: Array(9).fill(''),
            currentPlayer: 'X',
            gameOver: false,
            scores: { X: 0, O: 0, draws: 0 }
        });
        
        this.render(widgetId);
    }

    render(widgetId) {
        const game = this.games.get(widgetId);
        const content = document.getElementById(`${widgetId}-content`);
        
        content.innerHTML = `
            <div class="tic-tac-toe-container">
                <div class="game-info">
                    <div class="current-player">Сейчас ходит: <span class="player-${game.currentPlayer}">${game.currentPlayer}</span></div>
                    <div class="scores">
                        <span class="score-x">X: ${game.scores.X}</span>
                        <span class="score-o">O: ${game.scores.O}</span>
                        <span class="score-draw">Ничьи: ${game.scores.draws}</span>
                    </div>
                </div>
                
                <div class="game-board" id="board-${widgetId}">
                    ${game.board.map((cell, index) => `
                        <div class="cell" data-index="${index}">
                            ${cell ? `<span class="player-${cell}">${cell}</span>` : ''}
                        </div>
                    `).join('')}
                </div>
                
                <div class="game-controls">
                    <button class="btn btn-primary new-game-btn">Новая игра</button>
                    <button class="btn reset-scores-btn">Сбросить счёт</button>
                </div>
                
                ${game.gameOver ? `
                    <div class="game-over">
                        <div class="game-result">${this.getGameResult(game)}</div>
                    </div>
                ` : ''}
            </div>
        `;

        this.addEventListeners(widgetId);
    }

    addEventListeners(widgetId) {
        const game = this.games.get(widgetId);
        const board = document.getElementById(`board-${widgetId}`);
        const newGameBtn = board.parentElement.querySelector('.new-game-btn');
        const resetScoresBtn = board.parentElement.querySelector('.reset-scores-btn');

        board.querySelectorAll('.cell').forEach(cell => {
            cell.addEventListener('click', (e) => {
                if (game.gameOver) return;
                const index = parseInt(e.currentTarget.dataset.index);
                this.makeMove(widgetId, index);
            });
        });

        newGameBtn.addEventListener('click', () => this.resetGame(widgetId));
        resetScoresBtn.addEventListener('click', () => this.resetScores(widgetId));
    }

    makeMove(widgetId, index) {
        const game = this.games.get(widgetId);
        if (game.board[index] !== '' || game.gameOver) return;
        
        game.board[index] = game.currentPlayer;
        
        if (this.checkWin(game.board, game.currentPlayer)) {
            game.gameOver = true;
            game.scores[game.currentPlayer]++;
        } else if (this.checkDraw(game.board)) {
            game.gameOver = true;
            game.scores.draws++;
        } else {
            game.currentPlayer = game.currentPlayer === 'X' ? 'O' : 'X';
        }
        
        this.render(widgetId);
    }
    
    checkWin(board, player) {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        return winPatterns.some(pattern => pattern.every(index => board[index] === player));
    }
    
    checkDraw(board) {
        return board.every(cell => cell !== '');
    }
    
    getGameResult(game) {
        if (this.checkWin(game.board, 'X')) return '🎉 Игрок X победил!';
        if (this.checkWin(game.board, 'O')) return '🎉 Игрок O победил!';
        return '🤝 Ничья!';
    }
    
    resetGame(widgetId) {
        const game = this.games.get(widgetId);
        game.board = Array(9).fill('');
        game.currentPlayer = 'X';
        game.gameOver = false;
        this.render(widgetId);
    }
    
    resetScores(widgetId) {
        const game = this.games.get(widgetId);
        game.scores = { X: 0, O: 0, draws: 0 };
        this.resetGame(widgetId);
    }
    
    remove(widgetId) {
        this.games.delete(widgetId);
    }
}