// Player factory - called twice, once for X and once for O
function createPlayer(name, marker) {
  return { name, marker };
}


// Gameboard - single instance, manages board state
const Gameboard = (() => {
  let _board = Array(9).fill(null);

  const getBoard = () => [..._board];

  const placeMarker = (index, marker) => {
    if (_board[index] !== null) return false;
    _board[index] = marker;
    return true;
  };

  const resetBoard = () => {
    _board = Array(9).fill(null);
  };

  return { getBoard, placeMarker, resetBoard };
})();


// GameController — handles turn logic, win/tie checking
const GameController = (() => {
  let _players = [];
  let _activePlayerIndex = 0;
  let _gameOver = false;

  const WIN_COMBINATIONS = [
    [0, 1, 2], // top row
    [3, 4, 5], // middle row
    [6, 7, 8], // bottom row
    [0, 3, 6], // left column
    [1, 4, 7], // middle column
    [2, 5, 8], // right column
    [0, 4, 8], // diagonal down-right \
    [2, 4, 6], // diagonal down-left /
  ];

  const startGame = (playerX, playerO) => {
    _players = [playerX, playerO];
    _activePlayerIndex = 0;
    _gameOver = false;
    Gameboard.resetBoard();
  };

  const getActivePlayer = () => _players[_activePlayerIndex];

  const _switchPlayer = () => {
    _activePlayerIndex = _activePlayerIndex === 0 ? 1 : 0;
  };

  const _checkWin = (marker) => {
    const board = Gameboard.getBoard();
    for (const combo of WIN_COMBINATIONS) {
      const [a, b, c] = combo;
      if (board[a] === marker && board[b] === marker && board[c] === marker) {
        return combo;
      }
    }
    return null;
  };

  const _checkTie = () => {
    const board = Gameboard.getBoard();
    return board.every(cell => cell !== null);
  };

  const playRound = (index) => {
    if (_gameOver) return;

    const activePlayer = getActivePlayer();
    const placed = Gameboard.placeMarker(index, activePlayer.marker);
    if (!placed) return;

    // check win before tie — last move could be both
    const win = _checkWin(activePlayer.marker);
    if (win) {
      _gameOver = true;
      return { status: "win", player: activePlayer, combo: win };
    }

    if (_checkTie()) {
      _gameOver = true;
      return { status: "tie" };
    }

    _switchPlayer();
    return { status: "continue", player: getActivePlayer() };
  };

  const restartGame = () => {
    _gameOver = false;
    _activePlayerIndex = 0;
    Gameboard.resetBoard();
  };

  return { startGame, playRound, restartGame, getActivePlayer };
})();


// DisplayController — handles all DOM updates and event listeners
const DisplayController = (() => {
  const _setupScreen  = document.getElementById('setup');
  const _gameScreen   = document.getElementById('game');
  const _startBtn     = document.getElementById('start-btn');
  const _restartBtn   = document.getElementById('restart-btn');
  const _newGameBtn   = document.getElementById('new-game-btn');
  const _playerXInput = document.getElementById('player-x-name');
  const _playerOInput = document.getElementById('player-o-name');
  const _boardEl      = document.getElementById('board');
  const _statusEl     = document.getElementById('status');
  const _scoreXName   = document.getElementById('score-x-name');
  const _scoreOName   = document.getElementById('score-o-name');
  const _scoreXValue  = document.getElementById('score-x-value');
  const _scoreOValue  = document.getElementById('score-o-value');
  const _scoreCardX   = document.getElementById('score-card-x');
  const _scoreCardO   = document.getElementById('score-card-o');

  const _scores = { X: 0, O: 0 };

  const _getCells = () => document.querySelectorAll('.cell');

  const renderBoard = () => {
    const board = Gameboard.getBoard();
    _getCells().forEach(cell => {
      const index = Number(cell.dataset.index);
      const value = board[index];
      cell.querySelector('.cell-mark').textContent = value || '';
      cell.dataset.marker = value || '';
      cell.classList.toggle('cell--taken', value !== null);
      cell.classList.remove('cell--win');
    });
  };

  const _setActiveIndicator = (marker) => {
    _scoreCardX.classList.toggle('score-card--active', marker === 'X');
    _scoreCardO.classList.toggle('score-card--active', marker === 'O');
  };

  const updateStatus = (result) => {
    if (!result) return;

    if (result.status === 'win') {
      _statusEl.textContent = `${result.player.name} wins!`;
      _boardEl.classList.add('game--over');
      result.combo.forEach(i => {
        document.querySelector(`.cell[data-index="${i}"]`).classList.add('cell--win');
      });
      _scores[result.player.marker]++;
      _scoreXValue.textContent = _scores.X;
      _scoreOValue.textContent = _scores.O;
    } else if (result.status === 'tie') {
      _statusEl.textContent = "It's a tie!";
      _boardEl.classList.add('game--over');
    } else if (result.status === 'continue') {
      _statusEl.textContent = `${result.player.name}'s turn`;
      _setActiveIndicator(result.player.marker);
    }
  };

  _startBtn.addEventListener('click', () => {
    const nameX = _playerXInput.value.trim() || 'Player X';
    const nameO = _playerOInput.value.trim() || 'Player O';

    const playerX = createPlayer(nameX, 'X');
    const playerO = createPlayer(nameO, 'O');

    GameController.startGame(playerX, playerO);

    _scoreXName.textContent = nameX;
    _scoreOName.textContent = nameO;
    _scoreXValue.textContent = '0';
    _scoreOValue.textContent = '0';
    _scores.X = 0;
    _scores.O = 0;

    _setupScreen.classList.add('hidden');
    _gameScreen.classList.remove('hidden');

    renderBoard();
    const active = GameController.getActivePlayer();
    _statusEl.textContent = `${active.name}'s turn`;
    _setActiveIndicator(active.marker);
  });

  _restartBtn.addEventListener('click', () => {
    GameController.restartGame();
    _boardEl.classList.remove('game--over');
    renderBoard();
    const active = GameController.getActivePlayer();
    _statusEl.textContent = `${active.name}'s turn`;
    _setActiveIndicator(active.marker);
  });

  _newGameBtn.addEventListener('click', () => {
    _gameScreen.classList.add('hidden');
    _setupScreen.classList.remove('hidden');
    _boardEl.classList.remove('game--over');
    _playerXInput.value = '';
    _playerOInput.value = '';
  });

  // event delegation — handles clicks on all 9 cells from one listener
  _boardEl.addEventListener('click', (e) => {
    const cell = e.target.closest('.cell');
    if (!cell) return;

    const index = Number(cell.dataset.index);
    const result = GameController.playRound(index);

    renderBoard();
    updateStatus(result);
  });

  [_playerXInput, _playerOInput].forEach(input => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') _startBtn.click();
    });
  });

  return { renderBoard, updateStatus };
})();


// theme toggle — persists preference to localStorage
const _themeBtn = document.getElementById('theme-toggle');
const _root = document.documentElement;

const _systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
_root.dataset.theme = localStorage.getItem('theme') || (_systemDark ? 'dark' : 'light');

_themeBtn.addEventListener('click', () => {
  const next = _root.dataset.theme === 'dark' ? 'light' : 'dark';
  _root.dataset.theme = next;
  localStorage.setItem('theme', next);
});
