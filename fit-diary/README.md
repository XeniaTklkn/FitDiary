# FitDiary: запуск и описание проекта

FitDiary: дневник тренировок и физических показателей. Проект разделён на три Angular-модуля и серверную часть.

## Самый простой запуск на Windows

1. Установи Node.js версии 20 или новее с официального сайта: https://nodejs.org/
2. Распакуй архив проекта в обычную папку, например `C:\FitDiary`.
3. Открой папку `fit-diary`.
4. Дважды нажми `start.bat`.
5. При первом запуске скрипт установит зависимости и создаст `backend/.env`.
6. Дождись запуска двух окон командной строки. Не закрывай их.
7. Открой в браузере `http://localhost:4200`.

Проверка backend: `http://localhost:3000/api/health`. В ответе должно появиться `{"status":"ok","service":"FitDiary API"}`.

Если Windows спросит разрешение на доступ к сети, разреши доступ для частных сетей.

### Остановка

Закрой два окна командной строки, в которых работают Backend и Frontend, либо нажми `Ctrl+C` в каждом окне.

## Если запускать вручную

Открой два терминала в папке проекта.

Терминал 1: backend

```powershell
cd backend
npm install
Copy-Item .env.example .env   # только при первом запуске
npm start
```

Терминал 2: frontend

```powershell
npm install
npm start
```

Затем открой `http://localhost:4200`.

## Первый вход

1. На главной странице нажми «Начать бесплатно».
2. Зарегистрируй пользователя с именем, email и паролем от 6 символов.
3. После регистрации откроется закрытая часть приложения.
4. Добавь тренировку и физический показатель.

Данные сохраняются в `backend/data/db.json`. Не удаляй этот файл, если хочешь сохранить записи.

## Структура и требования курсовой

- `app/public`: открытая часть системы (`PublicModule`).
- `app/auth`: регистрация и вход (`AuthModule`).
- `app/private`: закрытая часть (`PrivateModule`), доступна после авторизации.
- `app/core/guards`: защита маршрутов.
- `app/core/services`: Angular-сервисы, через которые выполняются HTTP-запросы.
- `backend/server.js`: Node.js + Express REST API.
- `backend/database.js`: сервис чтения и записи JSON-базы данных.
- `backend/data/db.json`: файл с данными, создаётся автоматически.
- `docs/architecture.md`: карта сайта, бизнес-процесс, функциональная схема и поток данных.
- `docs/requirements-check.md`: таблица соответствия требованиям преподавателя.

В проекте реализованы три модуля с отдельными маршрутами, lazy loading закрытого модуля, защита маршрутов, Angular Reactive Forms, директива и pipe, а также CRUD для тренировок и физических показателей.

## REST API

Для тренировок и показателей реализованы все четыре операции:

| Метод | Назначение |
|---|---|
| GET | Получение списка и отдельной записи |
| POST | Добавление записи |
| PUT | Изменение записи |
| DELETE | Удаление записи |

Запросы к API находятся в Angular-сервисах `WorkoutService`, `MetricService` и `AuthService`, а не в компонентах. Сервер проверяет JWT и принадлежность записей пользователю.

## Публикация на VPS

Для выполнения требования о доступе из интернета проект нужно отдельно развернуть на VPS с публичным статическим IP. Docker и Docker Compose не используются. Инструкции и конфигурации Nginx/systemd находятся в папке `deploy` и в предыдущей части README проекта; перед публикацией обязательно замени `JWT_SECRET` в `backend/.env` на длинное случайное значение и не открывай порт 3000 наружу.

Локальный запуск на `localhost` сам по себе не выполняет требование публикации в интернете.

### Краткий порядок публикации на Ubuntu VPS без Docker

1. Получи VPS с публичным статическим IPv4 и подключись по SSH.
2. Установи Node.js 20+ и Nginx.
3. Скопируй папку проекта на сервер в `/opt/fitdiary`.
4. Установи backend:

```bash
cd /opt/fitdiary/backend
npm install --omit=dev
cp .env.example .env
nano .env
```

В `.env` задай уникальный `JWT_SECRET` длиной не менее 32 символов и оставь `HOST=127.0.0.1`.

5. Подготовь каталог данных и службу:

```bash
sudo mkdir -p /opt/fitdiary/backend/data
sudo chown -R www-data:www-data /opt/fitdiary/backend/data
sudo cp /opt/fitdiary/deploy/fitdiary-api.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now fitdiary-api
```

6. Собери frontend:

```bash
cd /opt/fitdiary
npm install
npm run build
sudo mkdir -p /var/www/fitdiary
sudo cp -r dist/fit-diary/browser/. /var/www/fitdiary/
```

7. Включи Nginx:

```bash
sudo cp /opt/fitdiary/deploy/fitdiary.nginx.conf /etc/nginx/sites-available/fitdiary
sudo ln -s /etc/nginx/sites-available/fitdiary /etc/nginx/sites-enabled/fitdiary
sudo nginx -t
sudo systemctl reload nginx
```

Открой входящие порты 22 и 80 в панели VPS/фаерволе. Порт 3000 наружу не открывай. После этого сайт должен открываться по `http://ПУБЛИЧНЫЙ_IP`.

После публикации проверь регистрацию, вход, добавление/изменение/удаление тренировок и показателей, а также доступ к `/app/dashboard` после выхода из аккаунта.


## Администратор

Административная панель доступна по адресу `/app/admin` только пользователям с ролью `admin`.
Чтобы создать первого администратора:

1. Откройте `backend/.env` (создайте его копированием `.env.example`).
2. Укажите `ADMIN_EMAIL`: email, с которым будете регистрировать администратора.
3. Перезапустите backend и зарегистрируйте пользователя с этим email.
4. Войдите под этой учётной записью. В меню появится раздел «Администрирование».

Администратор может просматривать пользователей, менять их роли и удалять пользователей вместе с их тренировками и показателями. Сервер проверяет роль при каждом административном запросе. Не оставляйте `ADMIN_EMAIL` со значением-примером на опубликованном сервере.
#   F i t D i a r y  
 #   F i t D i a r y  
 