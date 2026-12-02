const BASE = process.env.BASE_URL || 'http://localhost:4000/api';

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

const request = async (path, options = {}) => {
  const res = await fetch(`${BASE}${path}`, options);
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return { status: res.status, body };
};

const login = async (email, password) => {
  const res = await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return res;
};

const main = async () => {
  const health = await request('/health');
  record('GET /health', health.status === 200 && health.body?.status === 'ok');

  const accounts = [
    ['admin@abcveterinaria.com', 'admin123', 'ADMIN'],
    ['empleado@abcveterinaria.com', 'empleado123', 'EMPLOYEE'],
    ['cliente@abcveterinaria.com', 'cliente123', 'CLIENT'],
  ];

  const tokens = {};
  for (const [email, password, role] of accounts) {
    const res = await login(email, password);
    const ok = res.status === 200 && res.body?.user?.role === role && !!res.body?.token;
    record(`Login ${role}`, ok, ok ? '' : `status ${res.status}`);
    if (ok) tokens[role] = res.body.token;
  }

  if (tokens.ADMIN) {
    const stats = await request('/admin/stats', {
      headers: { Authorization: `Bearer ${tokens.ADMIN}` },
    });
    record('Admin /admin/stats', stats.status === 200 && !!stats.body?.totals);
  }

  if (tokens.EMPLOYEE) {
    const catalog = await request('/catalog/products', {
      headers: { Authorization: `Bearer ${tokens.EMPLOYEE}` },
    });
    record('Empleado /catalog/products', catalog.status === 200 && Array.isArray(catalog.body?.products));
  }

  if (tokens.CLIENT) {
    const appts = await request('/appointments', {
      headers: { Authorization: `Bearer ${tokens.CLIENT}` },
    });
    record('Cliente /appointments', appts.status === 200 && Array.isArray(appts.body?.appointments));
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} pruebas OK`);
  if (failed.length > 0) process.exit(1);
};

main().catch((err) => {
  console.error('Smoke test error:', err.message);
  process.exit(1);
});
