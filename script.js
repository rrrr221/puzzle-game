class PuzzleGame {
    constructor() {
        this.gridSize = 4;
        this.tiles = [];
        this.moves = 0;
        this.startTime = null;
        this.timerInterval = null;
        this.isGameWon = false;
        this.playerName = localStorage.getItem('playerName') || 'プレイヤー';
        this.init();
    }

    init() {
        this.createTiles();
        this.shufflePuzzle();
        this.startTimer();
    }

    createTiles() {
        this.tiles = [];
        const totalTiles = this.gridSize * this.gridSize;
        for (let i = 1; i < totalTiles; i++) {
            this.tiles.push(i);
        }
        this.tiles.push(null);
    }

    shufflePuzzle() {
        const shuffleCount = this.gridSize === 3 ? 50 : this.gridSize === 4 ? 200 : 500;
        for (let i = 0; i < shuffleCount; i++) {
            const validMoves = this.getValidMoves();
            const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
            this.moveTile(randomMove);
        }
        this.moves = 0;
        this.updateUI();
    }

    getValidMoves() {
        const emptyIndex = this.tiles.indexOf(null);
        const row = Math.floor(emptyIndex / this.gridSize);
        const col = emptyIndex % this.gridSize;
        const validMoves = [];

        if (row > 0) validMoves.push(emptyIndex - this.gridSize);
        if (row < this.gridSize - 1) validMoves.push(emptyIndex + this.gridSize);
        if (col > 0) validMoves.push(emptyIndex - 1);
        if (col < this.gridSize - 1) validMoves.push(emptyIndex + 1);

        return validMoves;
    }

    moveTile(index) {
        const emptyIndex = this.tiles.indexOf(null);
        [this.tiles[emptyIndex], this.tiles[index]] = [this.tiles[index], this.tiles[emptyIndex]];
    }

    handleTileClick(index) {
        if (this.isGameWon) return;

        const validMoves = this.getValidMoves();
        if (validMoves.includes(index)) {
            this.moveTile(index);
            this.moves++;
            this.updateUI();
            this.checkWin();
        }
    }

    checkWin() {
        const totalTiles = this.gridSize * this.gridSize;
        let isWon = true;
        for (let i = 0; i < totalTiles - 1; i++) {
            if (this.tiles[i] !== i + 1) {
                isWon = false;
                break;
            }
        }
        if (this.tiles[totalTiles - 1] !== null) {
            isWon = false;
        }

        if (isWon) {
            this.isGameWon = true;
            this.stopTimer();
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            
            // ランキングに記録
            this.saveScore(elapsed);
            
            document.getElementById('message').innerHTML = `🎉 成功！ ${this.moves}回の移動で完成しました！（${elapsed}秒）`;
            document.getElementById('message').classList.add('success');
        }
    }

    saveScore(time) {
        const difficulty = this.getDifficultyName();
        const score = {
            name: this.playerName,
            moves: this.moves,
            time: time,
            date: new Date().toLocaleDateString('ja-JP')
        };

        const rankings = JSON.parse(localStorage.getItem('rankings') || '{}');
        if (!rankings[difficulty]) {
            rankings[difficulty] = [];
        }

        rankings[difficulty].push(score);
        rankings[difficulty].sort((a, b) => {
            // まず移動数で比較、同じなら時間で比較
            if (a.moves !== b.moves) {
                return a.moves - b.moves;
            }
            return a.time - b.time;
        });

        // TOP 10のみ保持
        rankings[difficulty] = rankings[difficulty].slice(0, 10);
        localStorage.setItem('rankings', JSON.stringify(rankings));
    }

    getDifficultyName() {
        const difficulty = document.getElementById('difficulty').value;
        switch (difficulty) {
            case 'easy':
                return 'easy';
            case 'medium':
                return 'medium';
            case 'hard':
                return 'hard';
        }
    }

    render() {
        const puzzleDiv = document.getElementById('puzzle');
        puzzleDiv.innerHTML = '';
        puzzleDiv.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;

        this.tiles.forEach((tile, index) => {
            const tileDiv = document.createElement('div');
            tileDiv.className = 'puzzle-tile';
            if (tile === null) {
                tileDiv.classList.add('empty');
            } else {
                tileDiv.textContent = tile;
                tileDiv.onclick = () => this.handleTileClick(index);
            }
            puzzleDiv.appendChild(tileDiv);
        });
    }

    updateUI() {
        document.getElementById('moves').textContent = this.moves;
        this.render();
    }

    startTimer() {
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            document.getElementById('timer').textContent = elapsed;
        }, 1000);
    }

    stopTimer() {
        clearInterval(this.timerInterval);
    }

    reset() {
        this.stopTimer();
        this.isGameWon = false;
        this.moves = 0;
        document.getElementById('message').innerHTML = '';
        document.getElementById('message').classList.remove('success', 'info');
        this.init();
    }
}

let game = new PuzzleGame();

function newGame() {
    game.reset();
}

function shufflePuzzle() {
    if (game.isGameWon) {
        alert('ゲーム完了済みです。新しいゲームを始めてください。');
        return;
    }
    game.stopTimer();
    game.shufflePuzzle();
    game.startTimer();
    document.getElementById('message').innerHTML = '';
    document.getElementById('message').classList.remove('success', 'info');
}

function resetGame() {
    game.reset();
}

function changeDifficulty() {
    const difficulty = document.getElementById('difficulty').value;
    switch (difficulty) {
        case 'easy':
            game.gridSize = 3;
            break;
        case 'medium':
            game.gridSize = 4;
            break;
        case 'hard':
            game.gridSize = 5;
            break;
    }
    game.reset();
}

function switchTab(tabName) {
    // タブコンテンツを隠す
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // ボタンのアクティブ状態を変更
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // 選択されたタブを表示
    document.getElementById(tabName + '-tab').classList.add('active');
    event.target.classList.add('active');

    if (tabName === 'ranking') {
        renderRankings();
    }
}

function renderRankings() {
    const rankings = JSON.parse(localStorage.getItem('rankings') || '{}');
    const difficulties = ['easy', 'medium', 'hard'];
    const difficultyLabels = { easy: 'easy', medium: 'medium', hard: 'hard' };

    difficulties.forEach(difficulty => {
        const rankingDiv = document.getElementById(`ranking-${difficulty}`);
        const scores = rankings[difficulty] || [];

        if (scores.length === 0) {
            rankingDiv.innerHTML = '<div class="empty-ranking">ランキングデータがありません</div>';
        } else {
            rankingDiv.innerHTML = scores.map((score, index) => {
                const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
                return `
                    <div class="ranking-item">
                        <div class="rank-number rank-${index + 1}">${medal}</div>
                        <div class="rank-info">
                            <div class="rank-name">${score.name}</div>
                            <div class="rank-stats">
                                <span>🎯 ${score.moves}回</span>
                                <span>⏱️ ${score.time}秒</span>
                                <span>📅 ${score.date}</span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    });
}

function clearAllRankings() {
    if (confirm('すべてのランキングデータを削除してもよろしいですか？')) {
        localStorage.removeItem('rankings');
        renderRankings();
        alert('ランキングをクリアしました。');
    }
}

// ページ読み込み時にプレイヤー名を取得
window.addEventListener('load', () => {
    const savedName = localStorage.getItem('playerName');
    if (!savedName) {
        const name = prompt('プレイヤー名を入力してください:', 'プレイヤー');
        if (name) {
            localStorage.setItem('playerName', name);
            game.playerName = name;
        }
    }
});