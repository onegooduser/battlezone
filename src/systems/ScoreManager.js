const STORAGE_KEY = 'battlezone_highscores';

export class ScoreManager {
  constructor() {
    this.scores = this.load();
  }

  load() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      // ignore
    }
    return this.getDefaults();
  }

  getDefaults() {
    const defaults = [];
    for (let i = 0; i < 10; i++) {
      defaults.push({ name: 'AAA', score: (10 - i) * 1000 });
    }
    return defaults;
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.scores));
    } catch (e) {
      // ignore
    }
  }

  isHighScore(score) {
    return this.scores.length < 10 || score > this.scores[this.scores.length - 1].score;
  }

  addScore(name, score) {
    this.scores.push({ name, score });
    this.scores.sort((a, b) => b.score - a.score);
    this.scores = this.scores.slice(0, 10);
    this.save();
  }

  getScores() {
    return this.scores;
  }
}
