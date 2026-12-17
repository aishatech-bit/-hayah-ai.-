const express = require('express');
const path = require('path');
const { Repository } = require('./Repository');
const { AuthService } = require('./AuthService');
const { FieldCatalog } = require('./FieldCatalog');
const { ProgressService } = require('./ProgressService');

// Best-effort limiter (per server instance). Use a shared store for strict limits.
class RateLimiter {
  constructor(max, windowMs) { this.max = max; this.windowMs = windowMs; this.hits = new Map(); }
  middleware() {
    return (req, res, next) => {
      const now = Date.now(), list = (this.hits.get(req.ip) || []).filter(t => now - t < this.windowMs);
      if (list.length >= this.max) return res.status(429).json({ error: 'Too many attempts. Try again later.' });
      list.push(now); this.hits.set(req.ip, list); next();
    };
  }
}

class App {
  constructor({ repo = Repository.create(), secret = process.env.HAYAH_SECRET } = {}) {
    if (!secret) {
      if (process.env.NODE_ENV === 'production' || process.env.VERCEL) throw new Error('Set HAYAH_SECRET');
      secret = 'dev-only-secret'; console.warn('HAYAH_SECRET not set: using a dev secret.');
    }
    this.auth = new AuthService(repo, secret);
    this.catalog = new FieldCatalog();
    this.progress = new ProgressService(repo, this.catalog);
    this.app = express();
    this.app.set('trust proxy', 1);
    this.app.use(express.json({ limit: '20kb' }));
    this.routes();
  }
  wrap(fn) {
    return async (req, res) => {
      try { res.json(await fn(req)); }
      catch (e) {
        if (!e.status) console.error(e);
        res.status(e.status || 500).json({ error: e.status ? e.message : 'Server error. Try again.' });
      }
    };
  }
  payload(user, token) {
    return { token, user: user.profile, progress: user.progress, content: this.catalog.forDept(user.profile.dept) };
  }
  routes() {
    const a = this.app, limit = new RateLimiter(20, 15 * 60e3).middleware();
    a.post('/api/signup', limit, this.wrap(async r => { const u = await this.auth.signup(r.body || {}); return this.payload(u, this.auth.sign(u.email)); }));
    a.post('/api/login', limit, this.wrap(async r => { const b = r.body || {}; const u = await this.auth.login(b.email, String(b.password || '')); return this.payload(u, this.auth.sign(u.email)); }));
    a.get('/api/me', this.wrap(async r => this.payload(await this.auth.fromRequest(r))));
    a.post('/api/award', this.wrap(async r => this.progress.award(await this.auth.fromRequest(r), r.body || {})));
    a.use('/api', (q, s) => s.status(404).json({ error: 'Not found' }));
    a.use(express.static(path.join(__dirname, '..', 'public')));
  }
}
module.exports = { App };
