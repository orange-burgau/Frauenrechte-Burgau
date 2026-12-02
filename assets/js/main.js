const year = document.querySelector("#current-year");

if (year) {
  year.textContent = new Date().getFullYear();
}

const themeSelect = document.querySelector(".theme-picker__select");
const themeColor = document.querySelector('meta[name="theme-color"]');
const themeStorageKey = "frauenrechte-burgau-theme";
const themeColors = {
  default: "#f7f5f1",
  claymorphism: "#eee9f5",
  neobrutalism: "#fff8e9",
  glassmorphism: "#e7edf5",
  midnight: "#1d2232",
  ocean: "#e5f3f4",
  forest: "#edf1e8",
  sunset: "#fbefe8",
  monochrome: "#f1f0ed",
  sakura: "#fff0f4",
  retro: "#f4ecd8",
  ember: "#292321",
  arctic: "#eaf3f8",
  contrast: "#ffffff",
};

if (themeSelect) {
  const setTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    themeSelect.value = theme;

    if (themeColor) {
      themeColor.content = themeColors[theme];
    }
  };

  let savedTheme;
  try {
    savedTheme = localStorage.getItem(themeStorageKey);
  } catch (error) {
    console.warn("Das gespeicherte Theme konnte nicht geladen werden.", error);
  }

  setTheme(Object.hasOwn(themeColors, savedTheme) ? savedTheme : "default");

  themeSelect.addEventListener("change", () => {
    const theme = themeSelect.value;
    setTheme(Object.hasOwn(themeColors, theme) ? theme : "default");

    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch (error) {
      console.warn("Die Theme-Auswahl konnte nicht gespeichert werden.", error);
    }
  });
}

const snakeTrigger = document.querySelector(".snake-secret-trigger");
const snakeDialog = document.querySelector(".snake-dialog");
const snakeCanvas = document.querySelector(".snake-canvas");

if (snakeTrigger && snakeDialog && snakeCanvas && new URLSearchParams(window.location.search).has("snakeio")) {
  const context = snakeCanvas.getContext("2d");
  const scoreElement = snakeDialog.querySelector(".snake-dialog__score span");
  const statusElement = snakeDialog.querySelector(".snake-dialog__status");
  const gridSize = 20;
  const cellSize = snakeCanvas.width / gridSize;
  let snake;
  let food;
  let direction;
  let nextDirection;
  let score;
  let gameTimer;

  const draw = () => {
    const styles = getComputedStyle(document.documentElement);
    context.fillStyle = styles.getPropertyValue("--paper").trim();
    context.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
    context.strokeStyle = "rgb(100 100 100 / 12%)";
    context.lineWidth = 1;

    for (let index = 0; index <= gridSize; index += 1) {
      const offset = index * cellSize;
      context.beginPath();
      context.moveTo(offset, 0);
      context.lineTo(offset, snakeCanvas.height);
      context.moveTo(0, offset);
      context.lineTo(snakeCanvas.width, offset);
      context.stroke();
    }

    context.fillStyle = "#b43f51";
    context.beginPath();
    context.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize * 0.38,
      0,
      Math.PI * 2,
    );
    context.fill();

    context.fillStyle = styles.getPropertyValue("--accent").trim();
    snake.forEach((segment, index) => {
      const inset = index === 0 ? 1 : 2;
      context.beginPath();
      context.roundRect(
        segment.x * cellSize + inset,
        segment.y * cellSize + inset,
        cellSize - inset * 2,
        cellSize - inset * 2,
        5,
      );
      context.fill();
    });
  };

  const placeFood = () => {
    const availableCells = [];
    for (let y = 0; y < gridSize; y += 1) {
      for (let x = 0; x < gridSize; x += 1) {
        if (!snake.some((segment) => segment.x === x && segment.y === y)) {
          availableCells.push({ x, y });
        }
      }
    }
    return availableCells[Math.floor(Math.random() * availableCells.length)];
  };

  const stopGame = () => {
    window.clearInterval(gameTimer);
    gameTimer = undefined;
  };

  const finishGame = () => {
    stopGame();
    statusElement.textContent = `Spiel vorbei. Du hast ${score} Punkte gesammelt.`;
  };

  const move = () => {
    direction = nextDirection;
    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y,
    };
    const ateFood = head.x === food.x && head.y === food.y;
    const body = ateFood ? snake : snake.slice(0, -1);
    const hitBody = body.some((segment) => segment.x === head.x && segment.y === head.y);

    if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize || hitBody) {
      finishGame();
      return;
    }

    snake.unshift(head);
    if (ateFood) {
      score += 1;
      scoreElement.textContent = String(score);
      food = placeFood();
      if (!food) {
        finishGame();
        statusElement.textContent = `Gewonnen! Du hast ${score} Punkte gesammelt.`;
        return;
      }
    } else {
      snake.pop();
    }
    draw();
  };

  const setDirection = (name) => {
    const directions = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 },
    };
    const requested = directions[name];
    if (requested && requested.x !== -direction.x && requested.y !== -direction.y) {
      nextDirection = requested;
    }
  };

  const startGame = () => {
    stopGame();
    snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
    direction = { x: 1, y: 0 };
    nextDirection = direction;
    score = 0;
    food = placeFood();
    scoreElement.textContent = "0";
    statusElement.textContent = "Das Spiel läuft.";
    draw();
    gameTimer = window.setInterval(move, 130);
  };

  snakeTrigger.hidden = false;
  snakeTrigger.addEventListener("click", () => {
    snakeDialog.showModal();
    startGame();
  });
  snakeDialog.addEventListener("close", stopGame);
  snakeDialog.querySelector(".snake-dialog__restart").addEventListener("click", startGame);
  snakeDialog.querySelectorAll("[data-direction]").forEach((button) => {
    button.addEventListener("click", () => setDirection(button.dataset.direction));
  });
  document.addEventListener("keydown", (event) => {
    if (!snakeDialog.open) {
      return;
    }
    const keyDirections = {
      ArrowUp: "up",
      w: "up",
      ArrowDown: "down",
      s: "down",
      ArrowLeft: "left",
      a: "left",
      ArrowRight: "right",
      d: "right",
    };
    const requestedDirection = keyDirections[event.key] || keyDirections[event.key.toLowerCase()];
    if (requestedDirection) {
      event.preventDefault();
      setDirection(requestedDirection);
    }
  });
}
