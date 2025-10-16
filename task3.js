const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restart");
const difficultySelect = document.getElementById("difficulty");

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = true;

const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

cells.forEach(cell => cell.addEventListener("click", handleCellClick));
restartBtn.addEventListener("click", restartGame);

function handleCellClick(e) {
  const index = e.target.dataset.index;
  if (!gameActive || board[index] !== "") return;

  board[index] = currentPlayer;
  e.target.textContent = currentPlayer;

  if (checkWinner(currentPlayer)) {
    statusText.textContent = `Player ${currentPlayer} Wins! 🎉`;
    gameActive = false;
    return;
  }

  if (isDraw()) {
    statusText.textContent = "It's a Draw!";
    gameActive = false;
    return;
  }

  currentPlayer = "O";
  statusText.textContent = "Computer's Turn...";
  setTimeout(() => computerMove(), 500);
}

function computerMove() {
  if (!gameActive) return;
  const difficulty = difficultySelect.value;
  let move;

  if (difficulty === "easy") {
    move = randomMove();
  } else if (difficulty === "medium") {
    move = mediumMove();
  } else {
    move = bestMove(); // hard level = minimax AI
  }

  board[move] = "O";
  cells[move].textContent = "O";

  if (checkWinner("O")) {
    statusText.textContent = "Computer Wins! 🤖";
    gameActive = false;
    return;
  }

  if (isDraw()) {
    statusText.textContent = "It's a Draw!";
    gameActive = false;
    return;
  }

  currentPlayer = "X";
  statusText.textContent = "Player X's Turn";
}

// --- Easy: Random move ---
function randomMove() {
  const empty = board.map((v,i) => v === "" ? i : null).filter(v => v !== null);
  return empty[Math.floor(Math.random() * empty.length)];
}

// --- Medium: Try to win or block ---
function mediumMove() {
  let move = findWinningMove("O");
  if (move !== null) return move;
  move = findWinningMove("X");
  if (move !== null) return move;
  return randomMove();
}

// --- Hard: Minimax Algorithm ---
function bestMove() {
  let bestScore = -Infinity;
  let move;
  for (let i=0; i<9; i++) {
    if (board[i] === "") {
      board[i] = "O";
      let score = minimax(board, 0, false);
      board[i] = "";
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

const scores = { O: 1, X: -1, tie: 0 };

function minimax(newBoard, depth, isMaximizing) {
  const result = checkGameOver();
  if (result !== null) {
    return scores[result];
  }

  if (isMaximizing) {
    let best = -Infinity;
    for (let i=0; i<9; i++) {
      if (newBoard[i] === "") {
        newBoard[i] = "O";
        let score = minimax(newBoard, depth + 1, false);
        newBoard[i] = "";
        best = Math.max(score, best);
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i=0; i<9; i++) {
      if (newBoard[i] === "") {
        newBoard[i] = "X";
        let score = minimax(newBoard, depth + 1, true);
        newBoard[i] = "";
        best = Math.min(score, best);
      }
    }
    return best;
  }
}

function checkGameOver() {
  if (checkWinner("O")) return "O";
  if (checkWinner("X")) return "X";
  if (isDraw()) return "tie";
  return null;
}

function findWinningMove(player) {
  for (let [a,b,c] of winPatterns) {
    const line = [board[a], board[b], board[c]];
    if (line.filter(v => v === player).length === 2 && line.includes("")) {
      return [a,b,c][line.indexOf("")];
    }
  }
  return null;
}

function checkWinner(player) {
  return winPatterns.some(pattern => 
    pattern.every(i => board[i] === player)
  );
}

function isDraw() {
  return board.every(cell => cell !== "");
}

function restartGame() {
  board = ["","","","","","","","",""];
  currentPlayer = "X";
  gameActive = true;
  cells.forEach(c => c.textContent = "");
  statusText.textContent = "Player X's Turn";
}
