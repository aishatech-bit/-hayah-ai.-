const { HttpError } = require('./HttpError');
const GAMES = { run: 10, quiz: 20, mem: 20, scr: 15, survive: 15 }; // max points per play
const MAX_PLAYS = 3; // rewarded plays per game per day

class ProgressService {
  constructor(repo, catalog) { this.repo = repo; this.catalog = catalog; }
  static lagosNow() { return new Date(Date.now() + 36e5); }
  static today() { return ProgressService.lagosNow().toISOString().slice(0, 10); }
  static dayIndex() {
    const d = ProgressService.lagosNow(), y = d.getUTCFullYear();
    return Math.floor((Date.UTC(y, d.getUTCMonth(), d.getUTCDate()) - Date.UTC(y, 0, 0)) / 864e5);
  }
  async award(user, { kind, id, score } = {}) {
    const p = user.progress, day = ProgressService.today();
    let gained = 0;
    if (kind === 'challenge') {
      const c = this.catalog.challenge(String(id), user.profile.dept, ProgressService.dayIndex());
      if (!c) throw new HttpError(400, 'That challenge is not available.');
      const key = c.daily ? id + '@' + day : id;
      if (p.done[key]) throw new HttpError(409, 'Already completed.');
      p.done[key] = 1; gained = c.p;
    } else if (kind === 'game' && GAMES[id]) {
      const key = `g:${id}@${day}`, n = p.done[key] || 0;
      if (n >= MAX_PLAYS) throw new HttpError(429, 'Daily reward limit reached for this game.');
      p.done[key] = n + 1;
      gained = Math.max(0, Math.min(GAMES[id], Math.floor(Number(score)) || 0));
    } else throw new HttpError(400, 'Bad request.');
    p.pts += gained;
    if (gained && !p.days.includes(day)) p.days.push(day);
    p.days = p.days.slice(-30);
    await this.repo.saveUser(user);
    return { pts: p.pts, done: p.done, days: p.days, gained };
  }
}
module.exports = { ProgressService };
