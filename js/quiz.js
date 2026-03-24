export default class GameSession {
  constructor(category, level, total, player) {
    this.category = category;
    this.level = level;
    this.total = total;
    this.player = player;
    this.score = 0;
    this.pool = [];
    this.pointer = 0;
  }


  //-----------------fetch alquestions from api----------------
  async loadQuestions() {
    const url = this.buildUrl();
    const res = await fetch(url);
    const data = await res.json();
    if (data.response_code !== 0) {
      throw new Error('Failed to load questions');
    }
    this.pool = data.results;
    return this.pool;
  }

  //-------------------filter allapi on user choice category-------------------
  buildUrl() {
    let url = 'https://opentdb.com/api.php?';
    url += `amount=${this.total}`;
    url += `&difficulty=${this.level}`;
    if (this.category) {
      url += `&category=${this.category}`;
    }
    return url;
  }


  //-------------------get current question---------------------
  getActiveQuestion() {
    return this.pool[this.pointer];
  }


  //-------------------increase alscore---------------------
  addScore() {
    this.score++;
  }


  //-------------------move llnext question---------------------
  next() {
    this.pointer++;
    return this.pointer < this.pool.length;
  }


  //-------------------calculate percentage---------------------
  percentage() {
    return Math.round((this.score / this.total) * 100);
  }


  //-------------------get high scores---------------------
  getHighScores() {
    return JSON.parse(localStorage.getItem('quizHighScores') || '[]');
  }


  //-------------------save high score---------------------
  saveHighScore() {
    const scores = this.getHighScores();
    scores.push({
      name: this.player,
      percentage: this.percentage(),
      score: this.score,
      total: this.total,
      difficulty: this.level,
      date: new Date().toLocaleDateString()
    });
    scores.sort((a, b) => b.percentage - a.percentage);
    localStorage.setItem('quizHighScores', JSON.stringify(scores.slice(0, 10)));
  }


  //-------------------check law alcurrent score is the high score---------------------
  isHighScore() {
    const scores = this.getHighScores();
    if (scores.length < 10) return true;
    return this.percentage() > scores[scores.length - 1].percentage;
  }

  //-------------------return alresult w display info with btn "play again"----------------
  finish() {
    const percentage = this.percentage();
    const isHigh = this.isHighScore();
    if (isHigh) this.saveHighScore();
    const scores = this.getHighScores();
    return `
      <div class="game-card results-card">
        <h2 class="results-title">QUIZ COMPLETE!</h2>
        <p class="results-score-display">
          ${this.score}/${this.total}
        </p>
        <p class="results-percentage">
          ${percentage}% Accuracy
        </p>
        ${isHigh ? `
          <div class="new-record-badge">
            ⭐ NEW HIGH SCORE!
          </div>
        ` : ''}
        <div class="leaderboard">
          <h4 class="leaderboard-title">
            <i class="fa-solid fa-trophy"></i> Leaderboard
          </h4>
          <ul class="leaderboard-list">
            ${scores.map((s, i) => `
              <li class="leaderboard-item">
                <span>#${i + 1} ${s.name}</span>
                <span>${s.percentage}%</span>
              </li>
            `).join('')}
          </ul>
        </div>
        <div class="action-buttons">
          <button class="btn-restart" onclick="location.reload()">
            <i class="fa-solid fa-rotate-right"></i> PLAY AGAIN
          </button>
        </div>
      </div>
    `;
  }
}
