
const Player = (name, marker) => {
  let score = 0;
  const getName = () => name;
  const getScore = () => score;
  const incrementScore = () => score++;
  const resetScore = () => score = 0;
  const renamePlayer = (newName) => {
    name = newName
  };

  return {
    marker,
    getName,
    getScore,
    resetScore,
    renamePlayer,
    incrementScore
  };
};

const Domhandler = (() => {
  const updateText = (element, text) => {
    element.textContent = text
  };

  const hideElement = (element) => {
    element.classList.toggle('off');
  }
  const rotate90deg = (element) => {
    element.classList.toggle('active');
  }

  const createElement = (type) => {
    return document.createElement(type);
  }

  const clearCell = () => {
    const cellButtons = document.querySelectorAll('table button')
    cellButtons.forEach((btn) => {
      btn.textContent = ""
    })
  }

  const updateCell = (index, player) => {
    const currentCell = 
    document.querySelector(`[data-index="${index}"]`)
    const marker = player.marker

    if (currentCell) {
      updateText(currentCell, marker)
    } 
  };

  const appendElement = (parent, element) => {
    parent.appendChild(element)
  };

  const updateScoreDOM = (p1, p2) => {
    const p1ScoreElement = document.querySelector('#player1-score')
    const p2ScoreElement = document.querySelector('#player2-score')
    updateText(p1ScoreElement, p1.getScore())
    updateText(p2ScoreElement, p2.getScore())
  }

  const updatePopup = (player1, player2, winner, result = true) => {
    let resultMsg = ""
    if (result) {
      resultMsg = `${winner.getName()} wins!`;
    } else {
      resultMsg = `Draw Game`;
    }

    let popupContainer = document.querySelector('#pop-up');
    popupContainer.innerHTML = ''
    
    if (popupContainer) {
      hideElement(popupContainer);

      const msgContainer    = createElement('div');
      const buttonContainer = createElement('div');
      const scoreContainer  = createElement('div');
      const p1Score         = createElement('p');
      const p2Score         = createElement('p');
      
      const closeButton     = createElement('img');
      const resetButton     = createElement('img');
      const replayButton    = createElement('img');

      msgContainer.classList.add('winner')
      scoreContainer.classList.add('scr-ctr')
      buttonContainer.classList.add('btn-ctr')
      closeButton.classList.add('close-button')
      resetButton.classList.add('popup-button', 'reset-btn')
      replayButton.classList.add('popup-button', 'replay-btn')

      updateText(msgContainer, resultMsg)
      updateText(p1Score, player1.getScore())
      updateText(p2Score, player2.getScore())

      resetButton.src  = "src/reset-game.svg"
      replayButton.src = "src/play-game.svg"
      closeButton.src  = "src/close-button.svg"
  
      appendElement(scoreContainer, p1Score)
      appendElement(scoreContainer, p2Score)
      appendElement(buttonContainer, resetButton)
      appendElement(buttonContainer, replayButton)

      appendElement(popupContainer, closeButton)
      appendElement(popupContainer, msgContainer)
      appendElement(popupContainer, scoreContainer)
      appendElement(popupContainer, buttonContainer)
    }
  };

  const toggleTurnDOM = () => {
    const p1Score = document.querySelector('#player1-score');
    const p2Score = document.querySelector('#player2-score');
    p1Score.classList.toggle('hide-marker');
    p2Score.classList.toggle('hide-marker');
  }

  const toggleChangeImg = (img) => {
    img.src = img.dataset.state === 'locked' ? 'src/switch-on.svg' : 'src/switch-off.svg';
    img.dataset.state = img.dataset.state === 'locked' ? 'unlocked' : 'locked';
    
    const button = document.querySelector('#change-button'); 
    hideElement(button)
    
    const inputs = document.querySelectorAll('#settings > div > input');
    inputs.forEach(input => input.disabled = !input.disabled);

  }

  return {
    rotate90deg,
    hideElement,
    updateCell,
    updatePopup,
    clearCell,
    updateScoreDOM,
    toggleTurnDOM,
    toggleChangeImg
  }
})();

const Gameboard = (() => {
  let board = ["", "", "", "", "", "", "", "", ""];

  const getBoard = () => board;

  const setCell = (index, marker, player) => {
      board[index] = marker;
      Domhandler.updateCell(index, player);
  };

  const isCellEmpty = index => board[index] === "";

  const resetBoardArr = () => {
      board = ["", "", "", "", "", "", "", "", ""];
  };

  return {
    getBoard,
    setCell,
    isCellEmpty,
    resetBoardArr
  }
})();

const Controller = (() => {
  const player1 = Player('Player 1', 'X');
  const player2 = Player('Player 2', 'O');

  let currentPlayer = player1;
  let gameOver = false;

  const switchPlayer = () => {
    currentPlayer = currentPlayer === player1 ? player2 : player1;   
  };

  const renamePlayers = () => {
    const playerNames = document.querySelectorAll('#name')
    const [p1, p2] = playerNames
    player1.renamePlayer(p1.value)
    player2.renamePlayer(p2.value)
  }

  const restartGame = () => {
    if (currentPlayer === player2) Domhandler.toggleTurnDOM();
    currentPlayer = player1;

    player1.resetScore();
    player2.resetScore();
    Controller.resetGameOver();
    Domhandler.updateScoreDOM(player1, player2)
    Domhandler.clearCell();
    Gameboard.resetBoardArr();
  }

  const replayGame = () => {
    if (currentPlayer === player2) Domhandler.toggleTurnDOM();
    currentPlayer = player1;

    Controller.resetGameOver();
    Domhandler.clearCell();
    Gameboard.resetBoardArr();
  }

  const isFull = () => {
    const board = Gameboard.getBoard()
    return board.every(cell => cell !== ""); 
  }

  const resetGameOver = () => {
    gameOver = false;
  }

  const playRound = (index) => {
    if (gameOver) return;
    if (!Gameboard.isCellEmpty(index)) return;
    
    Gameboard.setCell(index, currentPlayer.marker, currentPlayer);

    if (checkWinner()) {
      gameOver = true;
      currentPlayer.incrementScore(); 
      Domhandler.updatePopup(player1, player2, currentPlayer)
      Domhandler.updateScoreDOM(player1, player2)
      return;
    }
    if (isFull()) {
      gameOver = true;
      Domhandler.updatePopup(player1, player2, currentPlayer, false);
      return;
    }
    Domhandler.toggleTurnDOM()
    switchPlayer();
  };

  const checkWinner = () => {
    const board = Gameboard.getBoard();
    const wins = [
      [0,1,2], [3,4,5], [6,7,8],
      [0,3,6], [1,4,7], [2,5,8],
      [0,4,8], [2,4,6]
    ];
    return wins.some(pattern => pattern.every(i => board[i] === currentPlayer.marker))
  };

  return {
      playRound,
      replayGame,
      restartGame,
      renamePlayers,
      resetGameOver
  };
})();

const renderBoard = (() => {
  const tictactoe = document.querySelector('#tictactoe');
  tictactoe.innerHTML = '';

  let index = 0;

  for (let row = 0; row < 3; row++) {
    const tr = document.createElement('tr');

    for (let col = 0; col < 3; col++) {
      const td = document.createElement('td');
      const button = document.createElement('button');

      button.dataset.index = index;
      td.appendChild(button);
      tr.appendChild(td);

      index++;
    }
    tictactoe.appendChild(tr);
  }

})();

const buttons = document.querySelectorAll('td > button');
buttons.forEach(button => {
  button.addEventListener('click', (e) => {
    const pos = Number(e.target.dataset.index)
    Controller.playRound(pos)
  })
});

const popupContainer = document.querySelector('#pop-up');
popupContainer.addEventListener("click", (e) => {
  if (e.target.matches(".close-button")) {
    Domhandler.hideElement(popupContainer)
  } else if (e.target.matches(".reset-btn")) {
    Domhandler.hideElement(popupContainer);
    Controller.restartGame();
  } else if (e.target.matches(".replay-btn")) {
    Domhandler.hideElement(popupContainer);
    Controller.replayGame();
  }
  popupContainer.innerHTML = ''
});

const menu = document.querySelector('#burger-menu');
const settingsContainer = document.querySelector('#settings');
const settingsItems = settingsContainer.children;

menu.addEventListener('click', () => {
  Domhandler.rotate90deg(menu);
  Domhandler.hideElement(settingsContainer);

  [...settingsItems].forEach(item => {
    Domhandler.hideElement(item);
  });
});


const settingsDom = document.querySelector('#settings');
settingsDom.addEventListener("click", (e) => {
  if (e.target.matches(".lock-icon")) {
    const img = e.target
    Domhandler.toggleChangeImg(img);
  }
  if (e.target.matches(".reset-btn")) {
    Controller.restartGame();
  }
  if (e.target.matches(".replay-btn")) {
    Controller.replayGame();
  } 
  if (e.target.matches("#change-button")) {
    Controller.renamePlayers();

    const img = document.querySelector('.lock-icon');
    Domhandler.toggleChangeImg(img);
  }

});




