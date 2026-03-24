export default class QuestionView {
  constructor(session, host, onFinish) {
    this.session = session;
    this.host = host;
    this.onFinish = onFinish;
    this.data = session.getActiveQuestion();
    this.position = session.pointer;
    this.text = this.decode(this.data.question);
    this.correct = this.decode(this.data.correct_answer);
    this.category = this.decode(this.data.category);
    this.options = this.shuffle([...this.data.incorrect_answers.map(a => this.decode(a)), this.correct]);
    this.locked = false;
    this.time = 15;
    this.timer = null;
    this.warningPlayed = false;
    this.sfxCorrect = new Audio('./sounds/correct-156911.mp3');
    this.sfxWrong = new Audio('./sounds/wrong-47985.mp3');
    this.sfxWarning = new Audio('./sounds/smartphone-camera-timer-397368.mp3');
    this.sfxResult = new Audio('./sounds/new-notification-09-352705.mp3');
  }

  //---------------convert html to text------------------
  decode(str) {
    const txt = document.createElement('textarea');
    txt.innerHTML = str;
    return txt.value;
  }


  //---------------shuffle llanswers---------------------
  shuffle(arr) {
    return arr.sort(() => Math.random() - 0.5);
  }

  //---------------bygeb percentage aluser---------------------
  progress() {
    return Math.round(((this.position + 1) / this.session.total) * 100);
  }

  //------------------alwarning sound stop---------------------
  stopWarningSound() {
    if (!this.sfxWarning.paused) {
      this.sfxWarning.pause();
      this.sfxWarning.currentTime = 0;
    }
  }

  //------------------display question box ---------------------
  render() {
    const difficultyIcon = {
      easy: 'fa-face-smile',
      medium: 'fa-face-meh',
      hard: 'fa-skull'
    }[this.session.level] || 'fa-face-smile';

    this.host.innerHTML = `
      <div class="game-card question-card">
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
            <span class="xp-value">
              Question ${this.position + 1}/${this.session.total}
            </span>
          </div>
          <div class="xp-bar">
            <div class="xp-bar-fill" style="width:${this.progress()}%"></div>
          </div>
        </div>
        <div class="stats-row">
          <div class="stat-badge category">
            <i class="fa-solid fa-bookmark"></i>
            <span>${this.category}</span>
          </div>
          <div class="stat-badge difficulty ${this.session.level}">
            <i class="fa-solid ${difficultyIcon}"></i>
            <span>${this.session.level}</span>
          </div>
          <div class="stat-badge timer">
            <i class="fa-solid fa-stopwatch"></i>
            <span class="timer-value">15</span>s
          </div>
          <div class="stat-badge counter">
            <i class="fa-solid fa-gamepad"></i>
            <span>${this.position + 1}/${this.session.total}</span>
          </div>
        </div>
        <h2 class="question-text">${this.text}</h2>
        <div class="answers-grid">
          ${this.options.map((ans, i) => `
            <button class="answer-btn" data-val="${ans}">
              <span class="answer-key">${i + 1}</span>
              <span class="answer-text">${ans}</span>
            </button>
          `).join('')}
        </div>
        <p class="keyboard-hint">
          <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
        </p>
        <div class="score-panel">
          <div class="score-item">
            <div class="score-item-label">Score</div>
            <div class="score-item-value">${this.session.score}</div>
          </div>
        </div>
      </div>
    `;
    this.bind();
    this.startClock();
  }

  //-------------------link kol question balanswer bta3to----------------------
  bind() {
    this.host.querySelectorAll('.answer-btn').forEach(btn =>
      btn.addEventListener('click', () => this.evaluate(btn))
    );
  }

  
  //-------------------start timer----------------------
  startClock() {
    const timerBadge = this.host.querySelector('.stat-badge.timer');
    const timerValue = timerBadge.querySelector('.timer-value');
    this.timer = setInterval(() => {
      this.time--;
      timerValue.textContent = this.time;
      if (this.time <= 5) {
        timerBadge.classList.add('warning');
        if (!this.warningPlayed) {
          this.sfxWarning.play().catch(() => {});
          this.warningPlayed = true;
        }
      }
      if (this.time <= 0) {
        clearInterval(this.timer);
        this.handleTimeout();
      }
    }, 1000);
  }

  //-------------------evaluate answer of user----------------------
  evaluate(btn) {
    if (this.locked) return;
    this.locked = true;
    clearInterval(this.timer);
    this.stopWarningSound();
    const isCorrect = btn.dataset.val === this.correct;
    btn.classList.add(isCorrect ? 'correct' : 'wrong');
    isCorrect ? this.sfxCorrect.play() : this.sfxWrong.play();
    if (isCorrect) this.session.addScore();
    this.reveal();
    setTimeout(() => this.next(), 1500);
  }

  //-------------------handle timeout when time is out w go to next question----------------------
  handleTimeout() {
    if (this.locked) return;
    this.locked = true;
    this.stopWarningSound();
    this.reveal();
    this.host.querySelector('.answers-grid')
      .insertAdjacentHTML('afterend', `
        <div class="time-up-bar">
          <i class="fa-solid fa-clock"></i> TIME'S UP!
        </div>
      `);
    setTimeout(() => this.next(), 1500);
  }

  //-------------------make all wrong answers disabled----------------------
  reveal() {
    this.host.querySelectorAll('.answer-btn').forEach(btn => {
      if (btn.dataset.val === this.correct) {
        btn.classList.add('correct-reveal');
      }
      btn.classList.add('disabled');
    });
  }

  
  //-------------------move to next question w if questions end byshow result----------------------
  next() {
    this.stopWarningSound();
    if (this.session.next()) {
      new QuestionView(this.session, this.host, this.onFinish).render();
    } else {
      this.sfxResult.play().catch(() => {});
      this.host.innerHTML = this.session.finish();
    }
  }
}
