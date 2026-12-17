# Архитектура FitDiary

## 1. Три глобальных модуля

Приложение разделено на три независимые функциональные части:

1. **PublicModule**: открытая часть, главная страница и описание приложения.
2. **AuthModule**: регистрация и вход.
3. **PrivateModule**: закрытая часть, личный кабинет, статистика, тренировки и физические показатели.

Каждая часть имеет собственную маршрутизацию через `RouterModule.forChild()`. Модули подключаются из корневого `AppRoutingModule` через `loadChildren`. Для `PrivateModule` используется `authMatchGuard`: он проверяет авторизацию до загрузки закрытого модуля. Дополнительно используются `authGuard` и `authChildGuard`.

## 2. Карта сайта

```mermaid
flowchart TD
    A["FitDiary / Главная"] --> B["О приложении"]
    A --> C["Вход"]
    A --> D["Регистрация"]
    C --> E{"Авторизация успешна?"}
    D --> F["Создание аккаунта"]
    F --> G["Личный кабинет"]
    C -->|Да| G
    C -->|Нет| C
    G --> H["Панель статистики"]
    G --> I["Тренировки"]
    G --> J["Физические показатели"]
    I --> K["Добавить тренировку"]
    I --> L["Редактировать тренировку"]
    I --> M["Удалить тренировку"]
    J --> N["Добавить замер"]
    J --> O["Редактировать замер"]
    J --> P["Удалить замер"]
    G --> Q["Выход"]
    Q --> A
```

## 3. Бизнес-процесс: основной пользовательский путь

```mermaid
flowchart TD
    A(["Пользователь открывает сайт"]) --> B["Главная страница"]
    B --> C{"Есть аккаунт?"}
    C -->|Нет| D["Регистрация"]
    D --> E["Проверка формы и создание аккаунта"]
    C -->|Да| F["Вход"]
    E --> G["Получение токена"]
    F --> H{"Данные верны?"}
    H -->|Нет| F
    H -->|Да| G
    G --> I["Переход в личный кабинет"]
    I --> J["Просмотр статистики"]
    J --> K{"Что нужно сделать?"}
    K -->|Тренировка| L["Список тренировок"]
    L --> M{"Действие"}
    M -->|Добавить| N["Форма тренировки"]
    M -->|Изменить| O["Форма редактирования"]
    M -->|Удалить| P["Подтверждение удаления"]
    K -->|Показатели| R["Список замеров"]
    R --> S["Добавить / изменить / удалить замер"]
    N --> T["Сохранение через сервис"]
    O --> T
    P --> T
    S --> T
    T --> U["Обновление данных на экране"]
    U --> J
    J --> V["Выход"]
    V --> B
```

## 4. Функциональная схема компонентов и сервисов

```mermaid
flowchart TD
    APP["AppComponent"] --> ROUTER["AppRoutingModule"]
    ROUTER --> PUB["PublicModule"]
    ROUTER --> AUTH["AuthModule"]
    ROUTER --> PRIV["PrivateModule (lazy loading)"]
    ROUTER --> GUARD["authMatchGuard / authGuard"]

    PUB --> PUBLAY["PublicLayoutComponent"]
    PUBLAY --> HOME["HomeComponent"]
    PUBLAY --> ABOUT["AboutComponent"]

    AUTH --> AUTHLAY["AuthLayoutComponent"]
    AUTHLAY --> LOGIN["LoginComponent"]
    AUTHLAY --> REGISTER["RegisterComponent"]
    LOGIN --> AS["AuthService"]
    REGISTER --> AS

    PRIV --> PRIVLAY["PrivateLayoutComponent"]
    PRIVLAY --> DASH["DashboardComponent"]
    PRIVLAY --> WLIST["WorkoutListComponent"]
    PRIVLAY --> WFORM["WorkoutFormComponent"]
    PRIVLAY --> METRICS["MetricsComponent"]

    DASH --> WS["WorkoutService"]
    DASH --> MS["MetricService"]
    WLIST --> WS
    WFORM --> WS
    METRICS --> MS

    AS --> HTTP["HttpClient + ApiInterceptor"]
    WS --> HTTP
    MS --> HTTP
    HTTP --> API["Node.js / Express REST API"]
    API --> AUTHAPI["JWT middleware"]
    AUTHAPI --> DB["JsonDatabase service"]
    DB --> FILE[("backend/data/db.json")]
```

## 5. Поток данных

1. Пользователь взаимодействует с компонентом Angular.
2. Компонент проверяет форму и вызывает метод соответствующего Angular-сервиса.
3. Сервис отправляет HTTP-запрос через `HttpClient`.
4. `ApiInterceptor` добавляет JWT-токен в заголовок `Authorization`.
5. Express API проверяет токен и права владельца записи.
6. Сервер обращается к `JsonDatabase`, которая читает или обновляет JSON-файл.
7. Сервер возвращает результат в Angular-сервис.
8. Компонент получает ответ и обновляет отображаемые данные.

## 6. Компоненты и сервисы

| Компонент | Назначение | Используемые сервисы |
|---|---|---|
| HomeComponent | Открытая главная страница | Нет |
| AboutComponent | Информация о приложении | Нет |
| LoginComponent | Вход | AuthService |
| RegisterComponent | Регистрация | AuthService |
| DashboardComponent | Сводная статистика | WorkoutService, MetricService |
| WorkoutListComponent | Список и удаление тренировок | WorkoutService |
| WorkoutFormComponent | Добавление и изменение тренировки | WorkoutService |
| MetricsComponent | CRUD физических показателей | MetricService |

## 7. REST API

| Метод | URL | Назначение |
|---|---|---|
| POST | `/api/auth/register` | Регистрация |
| POST | `/api/auth/login` | Вход |
| GET | `/api/auth/me` | Текущий пользователь |
| GET | `/api/workouts` | Получить тренировки |
| GET | `/api/workouts/:id` | Получить одну тренировку |
| POST | `/api/workouts` | Добавить тренировку |
| PUT | `/api/workouts/:id` | Изменить тренировку |
| DELETE | `/api/workouts/:id` | Удалить тренировку |
| GET | `/api/metrics` | Получить показатели |
| GET | `/api/metrics/:id` | Получить один замер |
| POST | `/api/metrics` | Добавить замер |
| PUT | `/api/metrics/:id` | Изменить замер |
| DELETE | `/api/metrics/:id` | Удалить замер |

Все запросы к API выполняются через Angular-сервисы `AuthService`, `WorkoutService` и `MetricService`. Компоненты не обращаются к базе напрямую.
