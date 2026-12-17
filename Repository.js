// Storage layer. Swap implementations without touching business logic.
class Repository {
  async getUser(email) { throw new Error('getUser not implemented'); }
  async saveUser(user) { throw new Error('saveUser not implemented'); }
  static create(env = process.env) {
    return env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY
      ? new SupabaseRepository(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY)
      : new MemoryRepository();
  }
}
class MemoryRepository extends Repository {
  constructor() { super(); this.users = new Map(); }
  async getUser(email) { return this.users.get(email) || null; }
  async saveUser(user) { this.users.set(user.email, user); }
}
class SupabaseRepository extends Repository {
  constructor(url, key) {
    super();
    this.url = url.replace(/\/$/, '') + '/rest/v1/users';
    this.headers = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
  }
  async getUser(email) {
    const r = await fetch(`${this.url}?email=eq.${encodeURIComponent(email)}&select=data`, { headers: this.headers });
    if (!r.ok) throw new Error('Database read failed');
    const rows = await r.json();
    return rows[0] ? rows[0].data : null;
  }
  async saveUser(user) {
    const r = await fetch(this.url, {
      method: 'POST',
      headers: { ...this.headers, Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ email: user.email, data: user })
    });
    if (!r.ok) throw new Error('Database write failed');
  }
}
module.exports = { Repository, MemoryRepository, SupabaseRepository };
