require('dotenv').config();

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('node:path');
const { JsonDatabase } = require('./database');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error('JWT_SECRET должен быть задан и содержать не менее 32 символов.');
  process.exit(1);
}

const databasePath = process.env.DATA_FILE ||
  path.join(__dirname, 'data', 'db.json');
const database = new JsonDatabase(databasePath);

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

if (process.env.CORS_ORIGIN) {
  const cors = require('cors');
  app.use(cors({ origin: process.env.CORS_ORIGIN.split(',') }));
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role || 'user' };
}

function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role || 'user' },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  try {
    if (!token) {
      return res.status(401).json({ message: 'Требуется авторизация' });
    }

    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch (_error) {
    return res.status(401).json({ message: 'Сессия истекла. Войдите снова.' });
  }
}

async function admin(req, res, next) {
  try {
    const data = await database.read();
    const currentUser = data.users.find(user => user.id === req.user.id);
    if (!currentUser || currentUser.role !== 'admin') {
      return res.status(403).json({ message: 'Доступ только для администратора' });
    }
    req.adminUser = currentUser;
    return next();
  } catch (error) { return next(error); }
}

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function nextId(items) {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

function validWorkout(value) {
  return Boolean(
    value &&
    typeof value.title === 'string' &&
    value.title.trim().length >= 3 &&
    typeof value.date === 'string' &&
    Number.isFinite(Number(value.duration)) &&
    Number(value.duration) >= 1 &&
    Number(value.duration) <= 600 &&
    Array.isArray(value.exercises)
  );
}

function validMetric(value) {
  return Boolean(
    value &&
    typeof value.date === 'string' &&
    Number.isFinite(Number(value.weight)) &&
    Number(value.weight) >= 20 &&
    Number(value.weight) <= 400 &&
    Number.isFinite(Number(value.bodyFat)) &&
    Number(value.bodyFat) >= 0 &&
    Number(value.bodyFat) <= 70 &&
    Number.isFinite(Number(value.pulse)) &&
    Number(value.pulse) >= 30 &&
    Number(value.pulse) <= 220
  );
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'FitDiary API' });
});

// Регистрация и вход
app.post('/api/auth/register', asyncRoute(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 6) {
    return res.status(400).json({
      message: 'Проверьте имя, email и пароль (минимум 6 символов)'
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await database.update(data => {
    if (data.users.some(user => user.email === email)) {
      return { conflict: true };
    }

    const user = {
      id: nextId(data.users),
      name,
      email,
      role: process.env.ADMIN_EMAIL && email === process.env.ADMIN_EMAIL.trim().toLowerCase() ? 'admin' : 'user',
      passwordHash
    };
    data.users.push(user);
    return { user };
  });

  if (result.conflict) {
    return res.status(409).json({
      message: 'Пользователь с таким email уже существует'
    });
  }

  return res.status(201).json({
    user: publicUser(result.user),
    token: createToken(result.user)
  });
}));

app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const data = await database.read();
  const user = data.users.find(item => item.email === email);

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Неверный email или пароль' });
  }

  const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (adminEmail && email === adminEmail && user.role !== 'admin') {
    await database.update(databaseData => {
      const account = databaseData.users.find(item => item.id === user.id);
      if (account) account.role = 'admin';
      return account;
    });
    user.role = 'admin';
  }

  return res.json({ user: publicUser(user), token: createToken(user) });
}));

app.get('/api/auth/me', auth, asyncRoute(async (req, res) => {
  const data = await database.read();
  const user = data.users.find(item => item.id === req.user.id);

  if (!user) {
    return res.status(401).json({ message: 'Пользователь не найден' });
  }

  return res.json(publicUser(user));
}));

// Административная часть. Все действия дополнительно проверяются на сервере.
app.get('/api/admin/users', auth, admin, asyncRoute(async (_req, res) => {
  const data = await database.read();
  return res.json(data.users.map(publicUser));
}));

app.put('/api/admin/users/:id/role', auth, admin, asyncRoute(async (req, res) => {
  const role = req.body.role;
  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Недопустимая роль' });
  }
  const result = await database.update(data => {
    const user = data.users.find(item => item.id === Number(req.params.id));
    if (!user) return null;
    user.role = role;
    return publicUser(user);
  });
  if (!result) return res.status(404).json({ message: 'Пользователь не найден' });
  return res.json(result);
}));

app.delete('/api/admin/users/:id', auth, admin, asyncRoute(async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ message: 'Нельзя удалить собственную учётную запись' });
  const removed = await database.update(data => {
    const index = data.users.findIndex(user => user.id === id);
    if (index < 0) return false;
    data.users.splice(index, 1);
    data.workouts = data.workouts.filter(item => item.userId !== id);
    data.metrics = data.metrics.filter(item => item.userId !== id);
    return true;
  });
  if (!removed) return res.status(404).json({ message: 'Пользователь не найден' });
  return res.status(204).end();
}));

// REST API тренировок и физических показателей
const resources = [
  { name: 'workouts', validate: validWorkout },
  { name: 'metrics', validate: validMetric }
];

for (const resource of resources) {
  const table = resource.name;
  const validate = resource.validate;

  app.get(`/api/${table}`, auth, asyncRoute(async (req, res) => {
    const data = await database.read();
    const items = data[table].filter(item => item.userId === req.user.id);
    items.sort((a, b) => table === 'workouts'
      ? String(b.date).localeCompare(String(a.date))
      : String(a.date).localeCompare(String(b.date)));
    return res.json(items);
  }));

  app.get(`/api/${table}/:id`, auth, asyncRoute(async (req, res) => {
    const data = await database.read();
    const item = data[table].find(record =>
      record.id === Number(req.params.id) &&
      record.userId === req.user.id
    );

    if (!item) {
      return res.status(404).json({ message: 'Запись не найдена' });
    }

    return res.json(item);
  }));

  app.post(`/api/${table}`, auth, asyncRoute(async (req, res) => {
    const itemData = { ...req.body };
    delete itemData.id;
    delete itemData.userId;
    delete itemData.password;
    delete itemData.passwordHash;

    if (!validate(itemData)) {
      return res.status(400).json({ message: 'Некорректные данные' });
    }

    const result = await database.update(data => {
      const item = {
        ...itemData,
        id: nextId(data[table]),
        userId: req.user.id
      };
      data[table].push(item);
      return item;
    });

    return res.status(201).json(result);
  }));

  app.put(`/api/${table}/:id`, auth, asyncRoute(async (req, res) => {
    const result = await database.update(data => {
      const index = data[table].findIndex(record =>
        record.id === Number(req.params.id) &&
        record.userId === req.user.id
      );

      if (index < 0) {
        return { notFound: true };
      }

      const itemData = { ...req.body };
      delete itemData.id;
      delete itemData.userId;
      delete itemData.password;
      delete itemData.passwordHash;

      const updated = { ...data[table][index], ...itemData };
      if (!validate(updated)) {
        return { invalid: true };
      }

      data[table][index] = updated;
      return { item: updated };
    });

    if (result.notFound) {
      return res.status(404).json({ message: 'Запись не найдена' });
    }
    if (result.invalid) {
      return res.status(400).json({ message: 'Некорректные данные' });
    }

    return res.json(result.item);
  }));

  app.delete(`/api/${table}/:id`, auth, asyncRoute(async (req, res) => {
    const result = await database.update(data => {
      const index = data[table].findIndex(record =>
        record.id === Number(req.params.id) &&
        record.userId === req.user.id
      );

      if (index < 0) {
        return false;
      }

      data[table].splice(index, 1);
      return true;
    });

    if (!result) {
      return res.status(404).json({ message: 'Запись не найдена' });
    }

    return res.status(204).end();
  }));
}

const frontendDirectory = path.resolve(__dirname, '..', 'dist', 'fit-diary', 'browser');
app.use(express.static(frontendDirectory));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }
  return res.sendFile(path.join(frontendDirectory, 'index.html'), error => {
    if (error) next(error);
  });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Внутренняя ошибка сервера' });
});

async function startServer() {
  const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (adminEmail) {
    await database.update(data => {
      const account = data.users.find(user => user.email === adminEmail);
      if (account) account.role = 'admin';
    });
  }
  app.listen(PORT, HOST, () => {
    console.log(`FitDiary API listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch(error => {
  console.error('Не удалось запустить сервер:', error);
  process.exit(1);
});
