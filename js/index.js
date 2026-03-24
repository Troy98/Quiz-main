import GameSession from './quiz.js';
import QuestionView from './question.js';
const setupForm = document.getElementById('quizOptions');
const nameField = document.getElementById('playerName');
const categoryField = document.getElementById('categoryMenu');
const difficultyField = document.getElementById('difficultyOptions');
const countField = document.getElementById('questionsNumber');
const launchBtn = document.getElementById('startQuiz');
const viewContainer = document.getElementById('questionsContainer');
let activeSession = null;


//---------------function alloader---------------------
function renderLoader() {
  viewContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
}



//---------------function clearView---------------------
function clearView() {
  viewContainer.innerHTML = '';
}

//---------------function alloader error message---------------------
function renderError(msg) {
  viewContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">${msg}</p>
      <button class="btn-play retry-btn">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
  `;

  viewContainer
    .querySelector('.retry-btn')
    .addEventListener('click', restartGame);
}


//---------------function alerror llinput alfadi---------------------
function renderFormError(msg) {
  const old = document.querySelector('.form-error');
  if (old) old.remove();

  const alert = document.createElement('div');
  alert.className = 'form-error';
  alert.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${msg}`;

  launchBtn.parentElement.insertBefore(alert, launchBtn);

  setTimeout(() => alert.remove(), 3000);
}


//---------------function validate input alnumber---------------------
function validateInputs() {
  const total = Number(countField.value);
  if (!total || total < 1 || total > 50) {
    return false;
  }
  return true;
}


//---------------function restart llform law 7sl error loader---------------------
function restartGame() {
  clearView();
  setupForm.classList.remove('hidden');
  activeSession = null;
}

//---------------function run algame--------------------------------------
async function runGame() {
  if (!validateInputs()) {
    renderFormError('Please enter a number between 1 and 50.');
    return;
  }
  const sessionConfig = {
    category: categoryField.value,
    difficulty: difficultyField.value,
    amount: countField.value,
    player: nameField.value.trim() || 'Player'
  };
  activeSession = new GameSession(
    sessionConfig.category,
    sessionConfig.difficulty,
    sessionConfig.amount,
    sessionConfig.player
  );
  setupForm.classList.add('hidden');
  renderLoader();
  try {
    const loaded = await activeSession.loadQuestions();
    clearView();
    if (!loaded.length) throw new Error('No questions found.');
    new QuestionView(activeSession, viewContainer, restartGame).render();
  } catch (error) {
    clearView();
    renderError(error.message);
  }
}

//----------------event albtn balkeyboard aw click----------------------
launchBtn.addEventListener('click', runGame);
countField.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    runGame();
  }
});
