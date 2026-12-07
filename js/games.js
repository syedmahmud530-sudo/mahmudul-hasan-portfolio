const gameElements = {
  choices: Array.from(document.querySelectorAll("[data-game-choice]")),
  modes: Array.from(document.querySelectorAll("[data-game-mode]")),
  gamePanel: document.querySelector("[data-game-panel]"),
  onlinePanel: document.querySelector("[data-online-panel]"),
  modeHeading: document.querySelector("[data-mode-heading]"),
  setupNote: document.querySelector("[data-game-setup-note]"),
  playerName: document.querySelector("#player-name"),
  localCountWrap: document.querySelector("[data-local-count-wrap]"),
  localPlayerCount: document.querySelector("[data-local-player-count]"),
  ludoPanel: document.querySelector("[data-ludo-panel]"),
  carromPanel: document.querySelector("[data-carrom-panel]"),
  ludoCanvas: document.querySelector("[data-ludo-board]"),
  carromCanvas: document.querySelector("[data-carrom-board]"),
  diceDisplay: document.querySelector("[data-dice-display]"),
  rollButton: document.querySelector("[data-roll-dice]"),
  gameHelp: document.querySelector("[data-game-help]"),
  turnStatus: document.querySelector("[data-turn-status]"),
  playersList: document.querySelector("[data-ludo-players]"),
  tokenPicker: document.querySelector("[data-token-picker]"),
  carromScore: document.querySelector("[data-carrom-score]"),
  carromHelp: document.querySelector("[data-carrom-help]"),
  onlineStatus: document.querySelector("[data-online-status]"),
  roomCode: document.querySelector("#room-code"),
  createRoom: document.querySelector("[data-create-room]"),
  joinRoom: document.querySelector("[data-join-room]"),
  quickMatch: document.querySelector("[data-quick-match]")
};

const playerColors = [
  { name: "Coral", fill: "#e65353", pale: "#ffe2df", dark: "#b62d3a" },
  { name: "Green", fill: "#24a878", pale: "#d9f4e5", dark: "#147652" },
  { name: "Gold", fill: "#f0b52e", pale: "#fff2c9", dark: "#9b6b10" },
  { name: "Blue", fill: "#4386e8", pale: "#dfebff", dark: "#285ca7" }
];
const safeLudoSpaces = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const ludoTrack = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 7], [0, 8],
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14], [7, 14],
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9], [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7], [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1],
  [8, 0], [7, 0], [6, 0]
];
const ludoHomeLanes = [
  [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
  [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
  [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
  [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]]
];
const carromPockets = [[58, 58], [582, 58], [58, 582], [582, 582]];
const carromPocketRadius = 27;
const firebaseSdkVersion = "11.10.0";
const ludoContext = gameElements.ludoCanvas.getContext("2d");
const carromContext = gameElements.carromCanvas.getContext("2d");

let selectedGame = "ludo";
let selectedMode = "";
let gameState = null;
let firebaseServices = null;
let firebaseUser = null;
let activeRoomCode = "";
let roomUnsubscribe = null;
let matchmakingCleanupRoomCode = "";
let ludoBotTimer = 0;
let carromAnimationFrame = 0;
let carromSettledFrames = 0;
let carromShotPoints = 0;
let carromPointer = null;
let carromPointerMode = "";
let ludoTokenHits = [];

function playerName() {
  const enteredName = gameElements.playerName.value.trim();
  return enteredName || "Player";
}

function setOnlineStatus(message) {
  gameElements.onlineStatus.textContent = message;
}

function setGameStatus(message) {
  gameElements.turnStatus.textContent = message;
}

function clearTimers() {
  window.clearTimeout(ludoBotTimer);
  window.cancelAnimationFrame(carromAnimationFrame);
}

function closeRoomListener() {
  if (roomUnsubscribe) {
    roomUnsubscribe();
    roomUnsubscribe = null;
  }
  activeRoomCode = "";
}

function showGameScreen(game, mode) {
  selectedGame = game;
  selectedMode = mode;
  carromPointer = null;
  carromPointerMode = "";
  clearTimers();
  gameElements.onlinePanel.hidden = mode !== "online";
  gameElements.gamePanel.hidden = mode === "online";
  gameElements.ludoPanel.hidden = game !== "ludo";
  gameElements.carromPanel.hidden = game !== "carrom";
  gameElements.localCountWrap.hidden = game !== "ludo" || mode !== "local";
  gameElements.setupNote.hidden = mode === "online";
  gameElements.modeHeading.textContent = game === "ludo" ? "Ready for a Ludo match?" : "Ready for a Carrom match?";
  document.querySelectorAll("[data-game-choice]").forEach((choice) => {
    const active = choice.dataset.gameChoice === game;
    choice.classList.toggle("is-selected", active);
    choice.setAttribute("aria-pressed", String(active));
  });
  gameElements.gamePanel.hidden = true;
  gameElements.onlinePanel.hidden = mode !== "online";
  gameElements.onlineStatus.textContent = mode === "online"
    ? "Choose a room option to get started."
    : gameElements.onlineStatus.textContent;
  if (mode === "online") {
    window.scrollTo({ top: gameElements.onlinePanel.offsetTop - 100, behavior: "smooth" });
    return;
  }
  startLocalGame(mode);
}

function getLocalPlayers(mode) {
  if (mode === "solo") {
    return [
      { name: playerName(), bot: false, uid: "" },
      { name: "Computer", bot: true, uid: "" }
    ];
  }

  const count = selectedGame === "carrom" ? 2 : Number(gameElements.localPlayerCount.value || 2);
  return Array.from({ length: count }, (_, index) => ({
    name: index === 0 ? playerName() : `Player ${index + 1}`,
    bot: false,
    uid: ""
  }));
}

function createLudoState(players) {
  return {
    players: players.map((player, index) => ({
      ...player,
      colorIndex: index % playerColors.length,
      tokens: [-1, -1, -1, -1]
    })),
    turn: 0,
    dice: 0,
    movable: [],
    winner: -1
  };
}

function createCarromState(players) {
  const coins = [];
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    coins.push({
      id: `coin-${index}`,
      owner: index % 2,
      x: 320 + Math.cos(angle) * 28,
      y: 320 + Math.sin(angle) * 28,
      vx: 0,
      vy: 0,
      pocketed: false,
      radius: 13
    });
  }
  coins.push({
    id: "queen",
    owner: -1,
    x: 320,
    y: 320,
    vx: 0,
    vy: 0,
    pocketed: false,
    radius: 13
  });
  return {
    players: players.map((player) => ({ ...player })),
    discs: coins,
    current: 0,
    scores: players.map(() => 0),
    winner: -1,
    striker: { x: 320, y: 535, vx: 0, vy: 0, radius: 17, pocketed: false }
  };
}

function startLocalGame(mode) {
  closeRoomListener();
  gameState = selectedGame === "ludo"
    ? createLudoState(getLocalPlayers(mode))
    : createCarromState(getLocalPlayers(mode));
  gameElements.gamePanel.hidden = false;
  gameElements.modeHeading.textContent = mode === "solo"
    ? "Your solo match is ready."
    : "Pass the device and take turns.";
  document.querySelector("[data-active-game-title]").textContent = selectedGame === "ludo" ? "Ludo" : "Carrom";
  document.querySelector("[data-active-mode-label]").textContent = mode === "solo" ? "Solo practice" : "Same-device match";
  gameElements.setupNote.hidden = true;
  gameElements.localCountWrap.hidden = selectedGame !== "ludo" || mode !== "local";
  gameElements.diceDisplay.textContent = "—";
  gameElements.gameHelp.textContent = "Roll a six to bring a token onto the board.";
  gameElements.carromHelp.textContent = "Drag along your baseline to position the striker, then pull back and release to shoot.";
  setGameStatus("Your turn");
  if (selectedGame === "ludo") {
    renderLudo();
    scheduleLudoBot();
  } else {
    renderCarrom();
    scheduleCarromBot();
  }
}

function ludoCellPosition(column, row) {
  const cellSize = 36;
  const boardOffset = 30;
  return {
    x: boardOffset + (column + 0.5) * cellSize,
    y: boardOffset + (row + 0.5) * cellSize
  };
}

function ludoPathPosition(index) {
  const [column, row] = ludoTrack[(index + ludoTrack.length - 1) % ludoTrack.length];
  return ludoCellPosition(column, row);
}

function ludoHomePosition(playerIndex, step) {
  const laneCell = ludoHomeLanes[playerIndex][step - 52];
  return laneCell ? ludoCellPosition(laneCell[0], laneCell[1]) : { x: 300, y: 300 };
}

function drawLudoBoard() {
  const ctx = ludoContext;
  const cellSize = 36;
  const boardOffset = 30;
  const yardSize = cellSize * 6;
  ctx.clearRect(0, 0, 600, 600);
  ctx.fillStyle = "#f4f8f3";
  ctx.fillRect(0, 0, 600, 600);

  const yards = [
    { x: boardOffset, y: boardOffset, color: 0 },
    { x: boardOffset, y: boardOffset + cellSize * 9, color: 1 },
    { x: boardOffset + cellSize * 9, y: boardOffset + cellSize * 9, color: 2 },
    { x: boardOffset + cellSize * 9, y: boardOffset, color: 3 }
  ];
  yards.forEach((yard) => {
    ctx.fillStyle = playerColors[yard.color].pale;
    ctx.fillRect(yard.x, yard.y, yardSize, yardSize);
    ctx.strokeStyle = playerColors[yard.color].fill;
    ctx.lineWidth = 2;
    ctx.strokeRect(yard.x, yard.y, yardSize, yardSize);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(yard.x + 24, yard.y + 24, yardSize - 48, yardSize - 48);
    ctx.strokeStyle = playerColors[yard.color].fill;
    ctx.strokeRect(yard.x + 24, yard.y + 24, yardSize - 48, yardSize - 48);
  });

  for (let index = 0; index < ludoTrack.length; index += 1) {
    const [column, row] = ludoTrack[index];
    const spot = ludoCellPosition(column, row);
    ctx.fillStyle = safeLudoSpaces.has(index) ? playerColors[Math.floor(index / 13)].pale : "#ffffff";
    ctx.fillRect(spot.x - cellSize / 2, spot.y - cellSize / 2, cellSize, cellSize);
    ctx.strokeStyle = "#cbd8d0";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(spot.x - cellSize / 2, spot.y - cellSize / 2, cellSize, cellSize);
  }

  ludoHomeLanes.forEach((lane, playerIndex) => {
    lane.forEach(([column, row]) => {
      const spot = ludoCellPosition(column, row);
      ctx.fillStyle = playerColors[playerIndex].pale;
      ctx.fillRect(spot.x - cellSize / 2, spot.y - cellSize / 2, cellSize, cellSize);
      ctx.strokeStyle = "#cbd8d0";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(spot.x - cellSize / 2, spot.y - cellSize / 2, cellSize, cellSize);
    });
  });

  const center = 300;
  const halfCenter = cellSize * 1.5;
  const centerTriangles = [
    { color: 0, points: [[center, center], [center - halfCenter, center - halfCenter], [center + halfCenter, center - halfCenter]] },
    { color: 1, points: [[center, center], [center - halfCenter, center - halfCenter], [center - halfCenter, center + halfCenter]] },
    { color: 2, points: [[center, center], [center - halfCenter, center + halfCenter], [center + halfCenter, center + halfCenter]] },
    { color: 3, points: [[center, center], [center + halfCenter, center - halfCenter], [center + halfCenter, center + halfCenter]] }
  ];
  centerTriangles.forEach(({ color, points }) => {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = playerColors[color].fill;
    ctx.fill();
  });
  ctx.strokeStyle = "#73847b";
  ctx.lineWidth = 2;
  ctx.strokeRect(center - halfCenter, center - halfCenter, cellSize * 3, cellSize * 3);

  gameState.players.forEach((player, playerIndex) => {
    const color = playerColors[player.colorIndex];
    const yard = yards[player.colorIndex];
    player.tokens.forEach((step, tokenIndex) => {
      let x;
      let y;
      if (step < 0) {
        x = yard.x + 72 + (tokenIndex % 2) * 72;
        y = yard.y + 72 + Math.floor(tokenIndex / 2) * 72;
      } else if (step >= 57) {
        x = 300;
        y = 300;
      } else if (step >= 52) {
        const home = ludoHomePosition(playerIndex, step);
        x = home.x;
        y = home.y;
      } else {
        const position = ludoPathPosition((playerIndex * 13 + step) % 52);
        x = position.x;
        y = position.y;
      }
      const movable = playerIndex === gameState.turn && (gameState.movable || []).includes(tokenIndex);
      ctx.beginPath();
      ctx.arc(x, y, movable ? 19 : 15, 0, Math.PI * 2);
      ctx.fillStyle = color.fill;
      ctx.fill();
      ctx.strokeStyle = movable ? "#102a2a" : "#ffffff";
      ctx.lineWidth = movable ? 4 : 3;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(tokenIndex + 1), x, y);
      if (movable) {
        ludoTokenHits.push({ x, y, playerIndex, tokenIndex });
      }
    });
  });
}

function renderLudo() {
  if (!gameState || selectedGame !== "ludo") {
    return;
  }
  ludoTokenHits = [];
  drawLudoBoard();
  gameElements.diceDisplay.textContent = gameState.dice ? String(gameState.dice) : "—";
  gameElements.playersList.replaceChildren();
  gameState.players.forEach((player, index) => {
    const row = document.createElement("div");
    row.className = `ludo-player-row${index === gameState.turn ? " is-active" : ""}`;
    const dot = document.createElement("span");
    dot.className = "player-color-dot";
    dot.style.backgroundColor = playerColors[player.colorIndex].fill;
    const name = document.createElement("span");
    name.textContent = `${player.name}${player.bot ? " · computer" : ""}`;
    row.append(dot, name);
    gameElements.playersList.append(row);
  });

  gameElements.tokenPicker.replaceChildren();
  const movableTokens = gameState.movable || [];
  if (movableTokens.length && isCurrentPlayersTurn()) {
    movableTokens.forEach((tokenIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `Move token ${tokenIndex + 1}`;
      button.addEventListener("click", () => moveLudoToken(tokenIndex));
      gameElements.tokenPicker.append(button);
    });
    gameElements.gameHelp.textContent = "Choose a highlighted token to move.";
  }
  if (gameState.winner >= 0) {
    gameElements.gameHelp.textContent = `${gameState.players[gameState.winner].name} wins!`;
    setGameStatus("Game over");
  } else {
    const current = gameState.players[gameState.turn];
    setGameStatus(current.bot ? "Computer's turn" : `${current.name}'s turn`);
  }
  gameElements.rollButton.disabled = Boolean(gameState.winner >= 0 || gameState.dice || !isCurrentPlayersTurn());
}

function isCurrentPlayersTurn() {
  if (!gameState) {
    return false;
  }
  const currentPlayerIndex = selectedGame === "carrom" ? gameState.current : gameState.turn;
  const current = gameState.players[currentPlayerIndex];
  if (!current) {
    return false;
  }
  return selectedMode !== "online" || current.uid === firebaseUser?.uid;
}

async function publishRoomState() {
  if (selectedMode !== "online" || !firebaseServices || !activeRoomCode || !gameState) {
    return;
  }
  try {
    await firebaseServices.update(
      firebaseServices.ref(firebaseServices.database, `rooms/${activeRoomCode}`),
      { state: gameState }
    );
  } catch (error) {
    setOnlineStatus(`Move could not sync: ${error.message}`);
    console.error("Could not sync game state:", error);
  }
}

function nextLudoTurn(extraTurn) {
  if (!extraTurn) {
    gameState.turn = (gameState.turn + 1) % gameState.players.length;
  }
  gameState.dice = 0;
  gameState.movable = [];
  renderLudo();
  publishRoomState();
  scheduleLudoBot();
}

function movableLudoTokens(player) {
  return player.tokens
    .map((step, index) => ({ step, index }))
    .filter(({ step }) => step < 0 ? gameState.dice === 6 : step + gameState.dice <= 57)
    .map(({ index }) => index);
}

function rollLudoDice() {
  if (!gameState || gameState.winner >= 0 || gameState.dice || !isCurrentPlayersTurn()) {
    return;
  }
  gameState.dice = Math.floor(Math.random() * 6) + 1;
  gameState.movable = movableLudoTokens(gameState.players[gameState.turn]);
  renderLudo();
  publishRoomState();
  if (!gameState.movable.length) {
    gameElements.gameHelp.textContent = "No token can move. The next player is up.";
    window.setTimeout(() => nextLudoTurn(gameState.dice === 6), 850);
    return;
  }
  if (gameState.players[gameState.turn].bot) {
    ludoBotTimer = window.setTimeout(() => {
      const token = gameState.movable[Math.floor(Math.random() * gameState.movable.length)];
      moveLudoToken(token);
    }, 750);
  }
}

function moveLudoToken(tokenIndex) {
  if (!gameState || !gameState.movable.includes(tokenIndex) || !isCurrentPlayersTurn()) {
    return;
  }
  const playerIndex = gameState.turn;
  const player = gameState.players[playerIndex];
  const previousStep = player.tokens[tokenIndex];
  player.tokens[tokenIndex] = previousStep < 0 ? 0 : previousStep + gameState.dice;
  if (player.tokens[tokenIndex] < 52) {
    const landingSpace = (playerIndex * 13 + player.tokens[tokenIndex]) % 52;
    if (!safeLudoSpaces.has(landingSpace)) {
      gameState.players.forEach((opponent, opponentIndex) => {
        if (opponentIndex === playerIndex) {
          return;
        }
        opponent.tokens = opponent.tokens.map((step) => {
          if (step >= 0 && step < 52 && (opponentIndex * 13 + step) % 52 === landingSpace) {
            return -1;
          }
          return step;
        });
      });
    }
  }
  const won = player.tokens.every((step) => step === 57);
  const rolledSix = gameState.dice === 6;
  if (won) {
    gameState.winner = playerIndex;
  }
  renderLudo();
  if (won) {
    publishRoomState();
    return;
  }
  nextLudoTurn(rolledSix);
}

function scheduleLudoBot() {
  window.clearTimeout(ludoBotTimer);
  if (selectedMode !== "solo" || selectedGame !== "ludo" || !gameState
    || !gameState.players[gameState.turn]?.bot || gameState.winner >= 0) {
    return;
  }
  ludoBotTimer = window.setTimeout(rollLudoDice, 850);
}

gameElements.ludoCanvas.addEventListener("click", (event) => {
  if (!gameState || !isCurrentPlayersTurn()) {
    return;
  }
  const bounds = gameElements.ludoCanvas.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * gameElements.ludoCanvas.width;
  const y = ((event.clientY - bounds.top) / bounds.height) * gameElements.ludoCanvas.height;
  const token = ludoTokenHits.find((hit) => Math.hypot(hit.x - x, hit.y - y) < 22);
  if (token) {
    moveLudoToken(token.tokenIndex);
  }
});

function carromStrikerPosition(playerIndex) {
  return { x: 320, y: playerIndex % 2 === 0 ? 535 : 105 };
}

function drawCarrom() {
  const ctx = carromContext;
  ctx.clearRect(0, 0, 640, 640);
  ctx.fillStyle = "#b87943";
  ctx.fillRect(0, 0, 640, 640);
  ctx.fillStyle = "#f5dfbd";
  ctx.fillRect(32, 32, 576, 576);
  ctx.strokeStyle = "#7a4b2d";
  ctx.lineWidth = 5;
  ctx.strokeRect(70, 70, 500, 500);
  carromPockets.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, carromPocketRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#35271e";
    ctx.fill();
  });
  ctx.beginPath();
  ctx.arc(320, 320, 76, 0, Math.PI * 2);
  ctx.strokeStyle = "#c79561";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(320, 320, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#a76b3d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(132, 118);
  ctx.lineTo(508, 118);
  ctx.moveTo(132, 522);
  ctx.lineTo(508, 522);
  ctx.stroke();

  gameState.discs.forEach((disc) => {
    if (disc.pocketed) {
      return;
    }
    ctx.beginPath();
    ctx.arc(disc.x, disc.y, disc.radius, 0, Math.PI * 2);
    ctx.fillStyle = disc.owner < 0 ? "#cb3448" : (disc.owner === 0 ? "#292d36" : "#f7f0e2");
    ctx.fill();
    ctx.strokeStyle = disc.owner === 1 ? "#9d8c74" : "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (disc.owner < 0) {
      ctx.beginPath();
      ctx.arc(disc.x, disc.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#fff4d8";
      ctx.fill();
    }
  });

  if (!gameState.striker.pocketed) {
    ctx.beginPath();
    ctx.arc(gameState.striker.x, gameState.striker.y, gameState.striker.radius, 0, Math.PI * 2);
    ctx.fillStyle = playerColors[gameState.current % playerColors.length].fill;
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gameState.striker.x, gameState.striker.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }

  if (carromPointer && carromPointerMode === "shoot" && !gameState.shotInProgress) {
    ctx.beginPath();
    ctx.moveTo(gameState.striker.x, gameState.striker.y);
    ctx.lineTo(carromPointer.x, carromPointer.y);
    ctx.strokeStyle = "#0e8b78";
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function renderCarrom() {
  if (!gameState || selectedGame !== "carrom") {
    return;
  }
  drawCarrom();
  gameElements.carromScore.replaceChildren();
  gameState.players.forEach((player, index) => {
    const row = document.createElement("div");
    row.className = "carrom-score-row";
    const name = document.createElement("span");
    name.textContent = player.name;
    const score = document.createElement("span");
    score.textContent = `${gameState.scores[index]} pts`;
    if (index === gameState.current) {
      name.style.color = playerColors[index].fill;
    }
    row.append(name, score);
    gameElements.carromScore.append(row);
  });
  if (gameState.winner >= 0) {
    gameElements.carromHelp.textContent = `${gameState.players[gameState.winner].name} wins the board!`;
    setGameStatus("Game over");
  } else {
    const current = gameState.players[gameState.current];
    gameElements.carromHelp.textContent = current.bot
      ? "Computer is lining up a shot."
      : `Drag along your baseline to position the striker, then pull back and release to shoot, ${current.name}.`;
    setGameStatus(current.bot ? "Computer's turn" : `${current.name}'s turn`);
  }
}

function carromPoint(event) {
  const bounds = gameElements.carromCanvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * gameElements.carromCanvas.width,
    y: ((event.clientY - bounds.top) / bounds.height) * gameElements.carromCanvas.height
  };
}

gameElements.carromCanvas.addEventListener("pointerdown", (event) => {
  if (!gameState || gameState.winner >= 0 || gameState.shotInProgress || !isCurrentPlayersTurn()) {
    return;
  }
  const point = carromPoint(event);
  const nearStriker = Math.hypot(point.x - gameState.striker.x, point.y - gameState.striker.y)
    <= gameState.striker.radius + 12;
  const onBaseline = Math.abs(point.y - gameState.striker.y) <= gameState.striker.radius + 12
    && point.x >= 132 && point.x <= 508;
  if (nearStriker) {
    carromPointerMode = "shoot";
  } else if (onBaseline) {
    carromPointerMode = "position";
    gameState.striker.x = Math.min(508 - gameState.striker.radius, Math.max(132 + gameState.striker.radius, point.x));
  } else {
    return;
  }
  carromPointer = point;
  gameElements.carromCanvas.setPointerCapture(event.pointerId);
  drawCarrom();
});

gameElements.carromCanvas.addEventListener("pointermove", (event) => {
  if (!carromPointer) {
    return;
  }
  carromPointer = carromPoint(event);
  if (carromPointerMode === "position") {
    gameState.striker.x = Math.min(508 - gameState.striker.radius, Math.max(132 + gameState.striker.radius, carromPointer.x));
  }
  drawCarrom();
});

gameElements.carromCanvas.addEventListener("pointerup", (event) => {
  if (!carromPointer || !gameState) {
    return;
  }
  const point = carromPoint(event);
  if (carromPointerMode === "position") {
    gameState.striker.x = Math.min(508 - gameState.striker.radius, Math.max(132 + gameState.striker.radius, point.x));
    carromPointer = null;
    carromPointerMode = "";
    drawCarrom();
    publishRoomState();
    return;
  }
  const dx = gameState.striker.x - point.x;
  const dy = gameState.striker.y - point.y;
  carromPointer = null;
  carromPointerMode = "";
  const distance = Math.min(140, Math.hypot(dx, dy));
  if (distance > 8) {
    const power = distance / 140 * 15;
    shootCarrom((dx / distance) * power, (dy / distance) * power);
  } else {
    drawCarrom();
  }
});

gameElements.carromCanvas.addEventListener("pointercancel", () => {
  carromPointer = null;
  carromPointerMode = "";
  if (gameState && selectedGame === "carrom") {
    drawCarrom();
  }
});

function shootCarrom(vx, vy) {
  if (!gameState || !isCurrentPlayersTurn() || gameState.shotInProgress) {
    return;
  }
  gameState.striker.vx = vx;
  gameState.striker.vy = vy;
  gameState.striker.pocketed = false;
  gameState.shotInProgress = true;
  carromShotPoints = 0;
  carromSettledFrames = 0;
  cancelAnimationFrame(carromAnimationFrame);
  carromAnimationFrame = requestAnimationFrame(animateCarrom);
}

function allCarromDiscs() {
  return [...gameState.discs.filter((disc) => !disc.pocketed), gameState.striker];
}

function pocketCarromDisc(disc) {
  if (disc.pocketed) {
    return;
  }
  disc.pocketed = true;
  disc.vx = 0;
  disc.vy = 0;
  if (disc === gameState.striker) {
    return;
  }
  if (disc.owner === gameState.current) {
    gameState.scores[gameState.current] += disc.owner < 0 ? 3 : 1;
    carromShotPoints += 1;
  }
}

function isCarromPocketApproach(disc, [pocketX, pocketY]) {
  const dx = pocketX - disc.x;
  const dy = pocketY - disc.y;
  const speed = Math.hypot(disc.vx, disc.vy);
  const reach = carromPocketRadius + disc.radius + 30;
  if (!speed || Math.abs(dx) > reach || Math.abs(dy) > reach) {
    return false;
  }
  const progress = dx * disc.vx + dy * disc.vy;
  const distanceFromPath = Math.abs(dx * disc.vy - dy * disc.vx) / speed;
  return progress > 0 && distanceFromPath <= carromPocketRadius + disc.radius + 2;
}

function updateCarromPhysics() {
  const discs = allCarromDiscs();
  discs.forEach((disc) => {
    disc.x += disc.vx;
    disc.y += disc.vy;
    disc.vx *= 0.986;
    disc.vy *= 0.986;
    if (Math.hypot(disc.vx, disc.vy) < 0.08) {
      disc.vx = 0;
      disc.vy = 0;
    }
    const pocketed = carromPockets.some(([x, y]) =>
      Math.hypot(disc.x - x, disc.y - y) <= carromPocketRadius + disc.radius + 2);
    if (pocketed) {
      pocketCarromDisc(disc);
      return;
    }
    const min = 83 + disc.radius;
    const max = 557 - disc.radius;
    const pocketApproach = carromPockets.some((pocket) => isCarromPocketApproach(disc, pocket));
    if ((disc.x < min || disc.x > max) && !pocketApproach) {
      disc.x = Math.min(max, Math.max(min, disc.x));
      disc.vx *= -0.82;
    }
    if ((disc.y < min || disc.y > max) && !pocketApproach) {
      disc.y = Math.min(max, Math.max(min, disc.y));
      disc.vy *= -0.82;
    }
  });

  const active = discs.filter((disc) => !disc.pocketed);
  for (let first = 0; first < active.length; first += 1) {
    for (let second = first + 1; second < active.length; second += 1) {
      const a = active[first];
      const b = active[second];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy);
      const minimum = a.radius + b.radius;
      if (!distance || distance >= minimum) {
        continue;
      }
      const nx = dx / distance;
      const ny = dy / distance;
      const overlap = minimum - distance;
      a.x -= nx * overlap / 2;
      a.y -= ny * overlap / 2;
      b.x += nx * overlap / 2;
      b.y += ny * overlap / 2;
      const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (relative < 0) {
        const impulse = -(1 + 0.9) * relative / 2;
        a.vx -= impulse * nx;
        a.vy -= impulse * ny;
        b.vx += impulse * nx;
        b.vy += impulse * ny;
      }
    }
  }
}

function animateCarrom() {
  if (!gameState || !gameState.shotInProgress) {
    return;
  }
  updateCarromPhysics();
  drawCarrom();
  const moving = allCarromDiscs().some((disc) => Math.hypot(disc.vx, disc.vy) > 0.25);
  carromSettledFrames = moving ? 0 : carromSettledFrames + 1;
  if (carromSettledFrames < 10) {
    carromAnimationFrame = requestAnimationFrame(animateCarrom);
    return;
  }
  finishCarromShot();
}

function finishCarromShot() {
  gameState.shotInProgress = false;
  if (gameState.striker.pocketed) {
    gameState.striker.pocketed = false;
    gameState.scores[gameState.current] = Math.max(0, gameState.scores[gameState.current] - 1);
    carromShotPoints = 0;
  }
  if (gameState.scores[gameState.current] >= 5
    || gameState.discs.every((disc) => disc.pocketed)) {
    gameState.winner = gameState.scores[0] === gameState.scores[1]
      ? gameState.current
      : gameState.scores[0] > gameState.scores[1] ? 0 : 1;
  } else if (!carromShotPoints) {
    gameState.current = (gameState.current + 1) % gameState.players.length;
  }
  gameState.striker = { ...carromStrikerPosition(gameState.current), vx: 0, vy: 0, radius: 17, pocketed: false };
  renderCarrom();
  publishRoomState();
  scheduleCarromBot();
}

function scheduleCarromBot() {
  window.clearTimeout(ludoBotTimer);
  if (selectedMode !== "solo" || selectedGame !== "carrom" || !gameState
    || !gameState.players[gameState.current]?.bot || gameState.winner >= 0) {
    return;
  }
  ludoBotTimer = window.setTimeout(() => {
    const targets = gameState.discs.filter((disc) => !disc.pocketed && disc.owner === gameState.current);
    const target = targets[Math.floor(Math.random() * targets.length)];
    if (!target) {
      gameState.current = 0;
      renderCarrom();
      return;
    }
    const from = carromStrikerPosition(gameState.current);
    const dx = target.x - from.x;
    const dy = target.y - from.y;
    const length = Math.hypot(dx, dy) || 1;
    gameState.striker = { ...from, vx: 0, vy: 0, radius: 17, pocketed: false };
    shootCarrom((dx / length) * 10, (dy / length) * 10);
  }, 900);
}

async function loadFirebaseServices() {
  if (firebaseServices) {
    return firebaseServices;
  }
  const { firebaseConfig } = await import("./firebase-config.js");
  const requiredKeys = ["apiKey", "authDomain", "databaseURL", "projectId", "appId"];
  if (requiredKeys.some((key) => !firebaseConfig[key])) {
    throw new Error("Firebase is not configured yet. Add the web app settings to js/firebase-config.js.");
  }
  const base = `https://www.gstatic.com/firebasejs/${firebaseSdkVersion}`;
  const [appModule, authModule, databaseModule] = await Promise.all([
    import(`${base}/firebase-app.js`),
    import(`${base}/firebase-auth.js`),
    import(`${base}/firebase-database.js`)
  ]);
  const app = appModule.getApps().length
    ? appModule.getApp()
    : appModule.initializeApp(firebaseConfig);
  const auth = authModule.getAuth(app);
  if (!auth.currentUser) {
    await authModule.signInAnonymously(auth);
  }
  firebaseUser = auth.currentUser;
  firebaseServices = {
    auth,
    database: databaseModule.getDatabase(app, firebaseConfig.databaseURL),
    ref: databaseModule.ref,
    get: databaseModule.get,
    set: databaseModule.set,
    update: databaseModule.update,
    onValue: databaseModule.onValue,
    runTransaction: databaseModule.runTransaction,
    remove: databaseModule.remove
  };
  return firebaseServices;
}

function newRoomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const randomBytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(randomBytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

function showRoomCode(code, message) {
  gameElements.roomCode.value = code;
  setOnlineStatus(`${message} Room code: ${code}. Share it with your friend.`);
}

function roomPlayers(room) {
  return Object.entries(room.players || {})
    .map(([uid, player]) => ({ uid, ...player }))
    .sort((a, b) => a.seat - b.seat);
}

async function createRoom(isPublic) {
  const services = await loadFirebaseServices();
  firebaseUser = services.auth.currentUser;
  const code = newRoomCode();
  const room = {
    game: selectedGame,
    hostUid: firebaseUser.uid,
    status: "waiting",
    public: Boolean(isPublic),
    players: {
      [firebaseUser.uid]: { name: playerName(), seat: 0 }
    },
    state: null,
    createdAt: Date.now()
  };
  await services.set(services.ref(services.database, `rooms/${code}`), room);
  activeRoomCode = code;
  subscribeToRoom(code);
  showRoomCode(code, isPublic ? "Looking for another player." : "Private room created.");
  if (isPublic) {
    await services.set(
      services.ref(services.database, `matchmaking/${selectedGame}/${firebaseUser.uid}`),
      code
    );
  }
}

async function joinRoom(code) {
  const services = await loadFirebaseServices();
  firebaseUser = services.auth.currentUser;
  const roomRef = services.ref(services.database, `rooms/${code}`);
  await new Promise((resolve, reject) => {
    let unsubscribe = () => {};
    unsubscribe = services.onValue(roomRef, (snapshot) => {
      unsubscribe();
      resolve(snapshot);
    }, (error) => {
      unsubscribe();
      reject(error);
    });
  });
  const result = await services.runTransaction(roomRef, (room) => {
    if (!room || room.game !== selectedGame || room.status !== "waiting"
      || Object.keys(room.players || {}).length >= 2
      || room.players?.[firebaseUser.uid]) {
      return;
    }
    room.players = room.players || {};
    room.players[firebaseUser.uid] = { name: playerName(), seat: 1 };
    room.status = "playing";
    return room;
  });
  if (!result.committed) {
    throw new Error("That room is full, closed, or for a different game.");
  }
  activeRoomCode = code;
  subscribeToRoom(code);
  showRoomCode(code, "Joined room.");
}

function initialOnlineGame(room) {
  const players = roomPlayers(room).map((player) => ({
    name: player.name,
    uid: player.uid,
    bot: false
  }));
  return room.game === "ludo" ? createLudoState(players) : createCarromState(players);
}

function subscribeToRoom(code) {
  if (roomUnsubscribe) {
    roomUnsubscribe();
  }
  const roomRef = firebaseServices.ref(firebaseServices.database, `rooms/${code}`);
  roomUnsubscribe = firebaseServices.onValue(roomRef, (snapshot) => {
    const room = snapshot.val();
    if (!room) {
      setOnlineStatus("This room is no longer available.");
      return;
    }
    if (room.game !== selectedGame) {
      setOnlineStatus("This room is for a different game.");
      return;
    }
    if (room.status === "playing" && room.public && room.hostUid === firebaseUser.uid
      && matchmakingCleanupRoomCode !== code) {
      matchmakingCleanupRoomCode = code;
      firebaseServices.remove(
        firebaseServices.ref(firebaseServices.database, `matchmaking/${room.game}/${firebaseUser.uid}`)
      ).catch((error) => {
        matchmakingCleanupRoomCode = "";
        setOnlineStatus(`Match found, but matchmaking cleanup failed: ${error.message}`);
        console.error("Could not clear the completed matchmaking entry:", error);
      });
    }
    const players = roomPlayers(room);
    if (room.status === "waiting") {
      setOnlineStatus(`Waiting for a second player (${players.length}/2). Room code: ${code}`);
      return;
    }
    if (!room.state && room.hostUid === firebaseUser.uid) {
      firebaseServices.update(roomRef, { state: initialOnlineGame(room) })
        .catch((error) => {
          setOnlineStatus(`Could not start the match: ${error.message}`);
          console.error("Could not initialize online match:", error);
        });
      return;
    }
    if (!room.state) {
      setOnlineStatus("The host is setting up the board…");
      return;
    }
    gameState = room.state;
    selectedMode = "online";
    gameElements.onlinePanel.hidden = true;
    gameElements.gamePanel.hidden = false;
    gameElements.ludoPanel.hidden = room.game !== "ludo";
    gameElements.carromPanel.hidden = room.game !== "carrom";
    gameElements.setupNote.hidden = true;
    gameElements.modeHeading.textContent = "Online room ready.";
    document.querySelector("[data-active-game-title]").textContent = room.game === "ludo" ? "Ludo" : "Carrom";
    document.querySelector("[data-active-mode-label]").textContent = `Online room · ${code}`;
    if (room.game === "ludo") {
      renderLudo();
    } else {
      renderCarrom();
    }
    setOnlineStatus(`Connected to room ${code}.`);
  }, (error) => {
    setOnlineStatus(`Room connection failed: ${error.message}`);
    console.error("Online room listener failed:", error);
  });
}

async function findOnlineMatch() {
  const services = await loadFirebaseServices();
  firebaseUser = services.auth.currentUser;
  const queueRef = services.ref(services.database, `matchmaking/${selectedGame}`);
  const waiting = await services.get(queueRef);
  const queue = waiting.val() || {};
  for (const [uid, code] of Object.entries(queue)) {
    if (uid === firebaseUser.uid || typeof code !== "string") {
      continue;
    }
    try {
      await joinRoom(code);
      try {
        await services.remove(
          services.ref(services.database, `matchmaking/${selectedGame}/${firebaseUser.uid}`)
        );
      } catch (error) {
        setOnlineStatus(`Joined the match, but your matchmaking entry could not be cleared: ${error.message}`);
        console.error("Could not clear the current matchmaking entry:", error);
      }
      return;
    } catch (error) {
      console.warn("A public room could not be joined; trying the next one:", error);
    }
  }
  await createRoom(true);
  setOnlineStatus(`Matchmaking is open. Waiting for another player. Room code: ${activeRoomCode}`);
}

gameElements.choices.forEach((choice) => {
  choice.addEventListener("click", () => {
    selectedGame = choice.dataset.gameChoice;
    gameElements.modeHeading.textContent = selectedGame === "ludo"
      ? "Ready for a Ludo match?"
      : "Ready for a Carrom match?";
    gameElements.gamePanel.hidden = true;
    gameElements.onlinePanel.hidden = true;
    gameElements.localCountWrap.hidden = true;
    gameElements.setupNote.hidden = false;
    clearTimers();
    closeRoomListener();
    gameElements.choices.forEach((item) => {
      const active = item === choice;
      item.classList.toggle("is-selected", active);
      item.setAttribute("aria-pressed", String(active));
    });
  });
});

gameElements.modes.forEach((button) => {
  button.addEventListener("click", () => showGameScreen(selectedGame, button.dataset.gameMode));
});

gameElements.rollButton.addEventListener("click", rollLudoDice);
document.querySelector("[data-new-game]").addEventListener("click", () => {
  if (selectedMode === "online") {
    setOnlineStatus("To restart, create or join another room.");
    return;
  }
  startLocalGame(selectedMode || "solo");
});
document.querySelector("[data-back-to-games]").addEventListener("click", () => {
  clearTimers();
  closeRoomListener();
  gameElements.gamePanel.hidden = true;
  gameElements.onlinePanel.hidden = true;
  gameElements.setupNote.hidden = false;
});
document.querySelector("[data-carrom-reset]").addEventListener("click", () => {
  if (selectedMode === "online") {
    setOnlineStatus("Start a new online room to reset the board.");
    return;
  }
  startLocalGame(selectedMode || "solo");
});

gameElements.createRoom.addEventListener("click", async () => {
  gameElements.createRoom.disabled = true;
  try {
    await createRoom(false);
  } catch (error) {
    setOnlineStatus(error.message);
    console.error("Could not create online room:", error);
  } finally {
    gameElements.createRoom.disabled = false;
  }
});

gameElements.joinRoom.addEventListener("click", async () => {
  const code = gameElements.roomCode.value.trim().toUpperCase();
  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) {
    setOnlineStatus("Enter the 8-character room code.");
    return;
  }
  gameElements.joinRoom.disabled = true;
  try {
    await joinRoom(code);
  } catch (error) {
    setOnlineStatus(error.message);
    console.error("Could not join online room:", error);
  } finally {
    gameElements.joinRoom.disabled = false;
  }
});

gameElements.quickMatch.addEventListener("click", async () => {
  gameElements.quickMatch.disabled = true;
  try {
    await findOnlineMatch();
  } catch (error) {
    setOnlineStatus(error.message);
    console.error("Quick match failed:", error);
  } finally {
    gameElements.quickMatch.disabled = false;
  }
});

try {
  gameElements.playerName.value = localStorage.getItem("game-player-name") || "";
} catch (error) {
  console.warn("Saved player name could not be read on this device:", error);
}
gameElements.playerName.addEventListener("change", () => {
  try {
    localStorage.setItem("game-player-name", gameElements.playerName.value.trim().slice(0, 18));
  } catch (error) {
    console.warn("Player name could not be saved on this device:", error);
  }
});

async function updateOnlineAvailability() {
  try {
    const { firebaseConfig } = await import("./firebase-config.js");
    const ready = ["apiKey", "authDomain", "databaseURL", "projectId", "appId"]
      .every((key) => Boolean(firebaseConfig[key]));
    [gameElements.createRoom, gameElements.joinRoom, gameElements.quickMatch]
      .forEach((button) => { button.disabled = !ready; });
    gameElements.setupNote.textContent = ready
      ? "Firebase is connected. Create a room or find an online player."
      : "Online play will unlock after Firebase setup. Solo and same-device games are ready now.";
    setOnlineStatus(ready ? "Firebase is ready for online rooms." : "Online games need Firebase setup.");
  } catch (error) {
    gameElements.setupNote.textContent = "Online games could not check Firebase setup. Refresh and try again.";
    setOnlineStatus(error.message);
    console.error("Firebase setup check failed:", error);
  }
}

updateOnlineAvailability();

if (typeof CanvasRenderingContext2D.prototype.roundRect !== "function") {
  CanvasRenderingContext2D.prototype.roundRect = function roundRect(x, y, width, height, radius) {
    this.beginPath();
    this.moveTo(x + radius, y);
    this.arcTo(x + width, y, x + width, y + height, radius);
    this.arcTo(x + width, y + height, x, y + height, radius);
    this.arcTo(x, y + height, x, y, radius);
    this.arcTo(x, y, x + width, y, radius);
    this.closePath();
    return this;
  };
}
