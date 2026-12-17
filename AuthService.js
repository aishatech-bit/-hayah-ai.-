const crypto = require('crypto');
const { HttpError } = require('./HttpError');
const clean = (v, n = 60) => String(v || '').trim().slice(0, n);

class AuthService {
  constructor(repo, secret) { this.repo = repo; this.secret = secret; }

  hash(password, salt = crypto.randomBytes(16).toString('hex')) {
    return salt + ':' + crypto.scryptSync(password, salt, 64).toString('hex');
  }
  verify(password, stored) {
    const [salt, h] = stored.split(':'), a = Buffer.from(h, 'hex'), b = crypto.scryptSync(password, salt, 64);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  sign(email) {
    const p = Buffer.from(JSON.stringify({ e: email, x: Date.now() + 7 * 864e5 })).toString('base64url');
    return p + '.' + crypto.createHmac('sha256', this.secret).update(p).digest('base64url');
  }
  verifyToken(token = '') {
    try {
      const [p, s] = token.split('.');
      if (!p || !s) return null;
      const ok = crypto.createHmac('sha256', this.secret).update(p).digest('base64url');
      if (s.length !== ok.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(ok))) return null;
      const d = JSON.parse(Buffer.from(p, 'base64url'));
      return d.x > Date.now() ? d.e : null;
    } catch (e) { return null; }
  }
  async signup(f) {
    const email = clean(f.email, 120).toLowerCase(), password = String(f.password || '');
    const profile = { email, nick: clean(f.nick, 16), uni: clean(f.uni), state: clean(f.state), dept: clean(f.dept, 80), av: clean(f.av, 12) };
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 6 || password.length > 100) throw new HttpError(400, 'Enter a valid email and a password of 6 or more characters.');
    if (!profile.nick || !profile.uni || !profile.state || !profile.dept) throw new HttpError(400, 'Fill in nickname, university, state and course.');
    if (await this.repo.getUser(email)) throw new HttpError(409, 'That email already has an account. Log in instead.');
    const user = { email, hash: this.hash(password), profile, progress: { pts: 0, done: {}, days: [] } };
    await this.repo.saveUser(user);
    return user;
  }
  async login(email, password) {
    const u = await this.repo.getUser(clean(email, 120).toLowerCase());
    if (!u || !this.verify(password, u.hash)) throw new HttpError(401, 'Email or password is wrong.');
    return u;
  }
  async fromRequest(req) {
    const email = this.verifyToken((req.headers.authorization || '').replace('Bearer ', ''));
    const u = email && await this.repo.getUser(email);
    if (!u) throw new HttpError(401, 'Please log in.');
    return u;
  }
}
module.exports = { AuthService };
