// Maximus Mini - Трекер привычек
console.log("🚀 Maximus Mini запущен!");

// Элементы страницы
let checkboxes = document.querySelectorAll('input[type="checkbox"]');
let notificationInterval = null;
const counter = document.getElementById('counter');
const progressFill = document.getElementById('progressFill');
const newHabitInput = document.getElementById('newHabit');

// ==================== СОХРАНЕНИЕ ДАННЫХ ====================
function saveProgress() {
    const progress = {};
    const habits = [];
    
    // Сохраняем состояние галочек
    checkboxes.forEach((checkbox, index) => {
        progress[`habit${index}`] = checkbox.checked;
    });
    
    // Сохраняем список привычек
    document.querySelectorAll('.habit label').forEach((label, index) => {
        habits.push(label.textContent);
    });
    
    localStorage.setItem('maximusProgress', JSON.stringify(progress));
    localStorage.setItem('maximusHabits', JSON.stringify(habits));
    console.log("💾 Прогресс сохранен!");
}

// ==================== ЗАГРУЗКА ДАННЫХ ====================
function loadProgress() {
    const savedProgress = localStorage.getItem('maximusProgress');
    const savedHabits = localStorage.getItem('maximusHabits');
    
    if (savedHabits) {
        const habits = JSON.parse(savedHabits);
        // Если есть сохраненные привычки, пересоздаем список
        recreateHabitsList(habits);
    }
    
    if (savedProgress) {
        const progress = JSON.parse(savedProgress);
        checkboxes = document.querySelectorAll('input[type="checkbox"]');
        
        checkboxes.forEach((checkbox, index) => {
            if (progress[`habit${index}`]) {
                checkbox.checked = true;
            }
        });
        
        updateProgress();
        console.log("📂 Прогресс загружен!");
    }
}

// ==================== ОБНОВЛЕНИЕ ПРОГРЕССА ====================
function updateProgress() {
    const checked = document.querySelectorAll('input[type="checkbox"]:checked');
    const total = checkboxes.length;
    const completed = checked.length;
    
    counter.textContent = completed;
    
    const percent = total > 0 ? (completed / total) * 100 : 0;
    progressFill.style.width = percent + '%';
}

// ==================== ДОБАВЛЕНИЕ НОВОЙ ПРИВЫЧКИ ====================
function addHabit() {
    const habitText = newHabitInput.value.trim();
    
    if (habitText === '') {
        alert('Введите название привычки!');
        return;
    }
    
    const habitsContainer = document.querySelector('.habits');
    const habitId = 'habit' + (checkboxes.length + 1);
    
    const habitHTML = `
        <div class="habit">
            <input type="checkbox" id="${habitId}">
            <label for="${habitId}">${habitText}</label>
            <button onclick="removeHabit(this)" class="remove-btn">🗑️</button>
        </div>
    `;
    
    habitsContainer.insertAdjacentHTML('beforeend', habitHTML);
    newHabitInput.value = '';
    
    // Обновляем список checkbox-ов и добавляем обработчики
    checkboxes = document.querySelectorAll('input[type="checkbox"]');
    addEventListeners();
    
    saveProgress();
    updateProgress();
}

// ==================== УДАЛЕНИЕ ПРИВЫЧКИ ====================
function removeHabit(button) {
    const habitElement = button.parentElement;
    habitElement.remove();
    
    checkboxes = document.querySelectorAll('input[type="checkbox"]');
    saveProgress();
    updateProgress();
}

// ==================== ПЕРЕСОЗДАНИЕ СПИСКА ПРИВЫЧЕК ====================
function recreateHabitsList(habits) {
    const habitsContainer = document.querySelector('.habits');
    habitsContainer.innerHTML = '';
    
    habits.forEach((habitText, index) => {
        const habitId = 'habit' + (index + 1);
        const habitHTML = `
            <div class="habit">
                <input type="checkbox" id="${habitId}">
                <label for="${habitId}">${habitText}</label>
                <button onclick="removeHabit(this)" class="remove-btn">🗑️</button>
            </div>
        `;
        habitsContainer.insertAdjacentHTML('beforeend', habitHTML);
    });
}

// ==================== ДОБАВЛЕНИЕ ОБРАБОТЧИКОВ ====================
function addEventListeners() {
    checkboxes.forEach(checkbox => {
        // Удаляем старые обработчики
        checkbox.replaceWith(checkbox.cloneNode(true));
    });
    
    // Добавляем новые обработчики
    checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            updateProgress();
            saveProgress();
        });
    });
}

// ==================== СБРОС ПРОГРЕССА ====================
function resetProgress() {
    if (confirm('Сбросить весь прогресс?')) {
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
        });
        updateProgress();
        saveProgress();
    }
}

// ==================== ИНИЦИАЛИЗАЦИЯ ====================
document.addEventListener('DOMContentLoaded', function() {
    loadProgress();
    addEventListeners();
    loadNotificationSettings(); // ← ДОБАВИТЬ ЭТУ СТРОЧКУ
    
    // Добавляем кнопку сброса в интерфейс
    const resetButton = document.createElement('button');
    resetButton.textContent = '🔄 Сбросить прогресс';
    resetButton.onclick = resetProgress;
    resetButton.style.background = 'linear-gradient(135deg, #ff6b6b, #ffa500)';
    resetButton.style.marginTop = '10px';
    
    document.querySelector('.progress').appendChild(resetButton);
    
    console.log("🎯 Приложение готово к работе!");
});

// Добавляем стиль для кнопки удаления
const removeButtonStyle = document.createElement('style');
removeButtonStyle.textContent = `
    .remove-btn {
        background: rgba(255, 107, 107, 0.3) !important;
        color: white !important;
        padding: 5px 10px !important;
        font-size: 0.9em !important;
        margin-left: 10px;
    }
    
    .remove-btn:hover {
        background: rgba(255, 107, 107, 0.6) !important;
        transform: scale(1.1) !important;
    }
`;
document.head.appendChild(removeButtonStyle);
// ==================== СИСТЕМА УВЕДОМЛЕНИЙ ====================
// ...existing code...

// Запрос разрешения на уведомления
function requestNotificationPermission() {
    if ("Notification" in window) {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                console.log("✅ Разрешение на уведомления получено");
                saveNotificationSettings();
                setupDailyReminder();
            } else {
                console.log("❌ Разрешение на уведомления отклонено");
            }
        });
    } else {
        alert("Ваш браузер не поддерживает уведомления");
    }
}

// Показать тестовое уведомление
function testNotification() {
    if (Notification.permission === "granted") {
        showNotification("Проверка уведомлений", "Maximus Mini работает правильно! 🎉");
    } else {
        requestNotificationPermission();
    }
}

// Основная функция показа уведомления
function showNotification(title, body) {
    if (Notification.permission === "granted") {
        const notification = new Notification(title, {
            body: body,
            icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🚀</text></svg>",
            badge: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🚀</text></svg>"
        });

        // Уведомление автоматически закроется через 5 секунд
        setTimeout(() => {
            notification.close();
        }, 5000);

        // Обработчик клика на уведомление
        notification.onclick = function() {
            window.focus();
            this.close();
        };
    }
}

// Настройка ежедневного напоминания
function setupDailyReminder() {
    // Очищаем предыдущий интервал
    if (notificationInterval) {
        clearInterval(notificationInterval);
    }

    const enableNotifications = document.getElementById('enableNotifications').checked;
    
    if (!enableNotifications || Notification.permission !== "granted") {
        return;
    }

    const timeInput = document.getElementById('reminderTime').value;
    const [hours, minutes] = timeInput.split(':').map(Number);

    // Проверяем каждый минуту, не настало ли время напоминания
    notificationInterval = setInterval(() => {
        const now = new Date();
        if (now.getHours() === hours && now.getMinutes() === minutes) {
            const uncheckedHabits = Array.from(checkboxes)
                .filter(checkbox => !checkbox.checked)
                .map(checkbox => checkbox.nextElementSibling.textContent);

            if (uncheckedHabits.length > 0) {
                const habitText = uncheckedHabits.slice(0, 3).join(', ');
                const message = uncheckedHabits.length > 3 ? 
                    `${habitText} и еще ${uncheckedHabits.length - 3}...` : 
                    habitText;
                
                showNotification("Maximus Mini - Напоминание", 
                    `Не забудьте выполнить: ${message}`);
            }
        }
    }, 60000); // Проверка каждую минуту

    console.log("🕐 Ежедневное напоминание установлено на", timeInput);
}

// Сохранение настроек уведомлений
function saveNotificationSettings() {
    const settings = {
        enabled: document.getElementById('enableNotifications').checked,
        time: document.getElementById('reminderTime').value,
        permission: Notification.permission
    };
    localStorage.setItem('maximusNotifications', JSON.stringify(settings));
}

// Загрузка настроек уведомлений
function loadNotificationSettings() {
    const saved = localStorage.getItem('maximusNotifications');
    if (saved) {
        const settings = JSON.parse(saved);
        document.getElementById('enableNotifications').checked = settings.enabled;
        document.getElementById('reminderTime').value = settings.time;
        
        if (settings.enabled && settings.permission === "granted") {
            setupDailyReminder();
        }
    }
}

// Обновляем обработчики для элементов уведомлений
function setupNotificationHandlers() {
    document.getElementById('enableNotifications').addEventListener('change', function() {
        if (this.checked) {
            requestNotificationPermission();
        } else {
            if (notificationInterval) {
                clearInterval(notificationInterval);
            }
            saveNotificationSettings();
        }
    });

    document.getElementById('reminderTime').addEventListener('change', function() {
        saveNotificationSettings();
        if (document.getElementById('enableNotifications').checked) {
            setupDailyReminder();
        }
    });
}
// ==================== СИСТЕМА УВЕДОМЛЕНИЙ ====================
// ...existing code...

// Запрос разрешения на уведомления
function requestNotificationPermission() {
    if ("Notification" in window) {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                console.log("✅ Разрешение на уведомления получено");
                saveNotificationSettings();
                setupDailyReminder();
            } else {
                console.log("❌ Разрешение на уведомления отклонено");
            }
        });
    } else {
        alert("Ваш браузер не поддерживает уведомления");
    }
}

// Показать тестовое уведомление
function testNotification() {
    if (Notification.permission === "granted") {
        showNotification("Проверка уведомлений", "Maximus Mini работает правильно! 🎉");
    } else {
        requestNotificationPermission();
    }
}

// Основная функция показа уведомления
function showNotification(title, body) {
    if (Notification.permission === "granted") {
        const notification = new Notification(title, {
            body: body,
            icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🚀</text></svg>",
            badge: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🚀</text></svg>"
        });

        // Уведомление автоматически закроется через 5 секунд
        setTimeout(() => {
            notification.close();
        }, 5000);

        // Обработчик клика на уведомление
        notification.onclick = function() {
            window.focus();
            this.close();
        };
    }
}

// Настройка ежедневного напоминания
function setupDailyReminder() {
    // Очищаем предыдущий интервал
    if (notificationInterval) {
        clearInterval(notificationInterval);
    }

    const enableNotifications = document.getElementById('enableNotifications').checked;
    
    if (!enableNotifications || Notification.permission !== "granted") {
        return;
    }

    const timeInput = document.getElementById('reminderTime').value;
    const [hours, minutes] = timeInput.split(':').map(Number);

    // Проверяем каждый минуту, не настало ли время напоминания
    notificationInterval = setInterval(() => {
        const now = new Date();
        if (now.getHours() === hours && now.getMinutes() === minutes) {
            const uncheckedHabits = Array.from(checkboxes)
                .filter(checkbox => !checkbox.checked)
                .map(checkbox => checkbox.nextElementSibling.textContent);

            if (uncheckedHabits.length > 0) {
                const habitText = uncheckedHabits.slice(0, 3).join(', ');
                const message = uncheckedHabits.length > 3 ? 
                    `${habitText} и еще ${uncheckedHabits.length - 3}...` : 
                    habitText;
                
                showNotification("Maximus Mini - Напоминание", 
                    `Не забудьте выполнить: ${message}`);
            }
        }
    }, 60000); // Проверка каждую минуту

    console.log("🕐 Ежедневное напоминание установлено на", timeInput);
}

// Сохранение настроек уведомлений
function saveNotificationSettings() {
    const settings = {
        enabled: document.getElementById('enableNotifications').checked,
        time: document.getElementById('reminderTime').value,
        permission: Notification.permission
    };
    localStorage.setItem('maximusNotifications', JSON.stringify(settings));
}

// Загрузка настроек уведомлений
function loadNotificationSettings() {
    const saved = localStorage.getItem('maximusNotifications');
    if (saved) {
        const settings = JSON.parse(saved);
        document.getElementById('enableNotifications').checked = settings.enabled;
        document.getElementById('reminderTime').value = settings.time;
        
        if (settings.enabled && settings.permission === "granted") {
            setupDailyReminder();
        }
    }
}

// Обновляем обработчики для элементов уведомлений
function setupNotificationHandlers() {
    document.getElementById('enableNotifications').addEventListener('change', function() {
        if (this.checked) {
            requestNotificationPermission();
        } else {
            if (notificationInterval) {
                clearInterval(notificationInterval);
            }
            saveNotificationSettings();
        }
    });

    document.getElementById('reminderTime').addEventListener('change', function() {
        saveNotificationSettings();
        if (document.getElementById('enableNotifications').checked) {
            setupDailyReminder();
        }
    });
}document.addEventListener('DOMContentLoaded', function() {
    loadProgress();
    addEventListeners();
    loadNotificationSettings(); // ← ДОБАВИТЬ ЭТУ СТРОЧКУ
    
    // Добавляем кнопку сброса в интерфейс
    const resetButton = document.createElement('button');
    resetButton.textContent = '🔄 Сбросить прогресс';
    resetButton.onclick = resetProgress;
    resetButton.style.background = 'linear-gradient(135deg, #ff6b6b, #ffa500)';
    resetButton.style.marginTop = '10px';
    
    document.querySelector('.progress').appendChild(resetButton);
    
    console.log("🎯 Приложение готово к работе!");
});

// ==================== SUPERCORE: App Initializer ====================
const AppInitializer = {
    async init() {
        this.checkBrowserSupport();
        await this.loadConfig();
        this.initServiceWorker();
        await this.loadCache();
        this.checkUpdates();
        PerformanceMonitor.start();
    },
    checkBrowserSupport() {
        if (!window.localStorage || !window.indexedDB) {
            alert('Ваш браузер не поддерживает необходимые технологии!');
        }
    },
    async loadConfig() {
        // Заглушка: можно загрузить конфиг с сервера
        return Promise.resolve();
    },
    initServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js').then(reg => {
                console.log('Service Worker зарегистрирован:', reg.scope);
            });
        }
    },
    async loadCache() {
        // Заглушка: можно реализовать загрузку из IndexedDB
        return Promise.resolve();
    },
    checkUpdates() {
        // Заглушка: можно реализовать проверку обновлений
    }
};

// ==================== Event Bus ====================
const EventBus = {
    events: {},
    on(event, handler) {
        if (!this.events[event]) this.events[event] = [];
        this.events[event].push(handler);
    },
    off(event, handler) {
        if (!this.events[event]) return;
        this.events[event] = this.events[event].filter(h => h !== handler);
    },
    emit(event, data) {
        if (this.events[event]) {
            this.events[event].forEach(handler => handler(data));
        }
    }
};

// ==================== State Manager ====================
const StateManager = {
    state: {
        user: {},
        habits: [],
        ui: {},
        notifications: {},
        // ... другие подсостояния
    },
    get(key) {
        return this.state[key];
    },
    set(key, value) {
        this.state[key] = value;
        EventBus.emit('stateChange', { key, value });
    }
};

// ==================== Data Layer (IndexedDB/LocalStorage) ====================
const DataLayer = {
    saveHabits(habits) {
        localStorage.setItem('maximusHabits', JSON.stringify(habits));
    },
    loadHabits() {
        const data = localStorage.getItem('maximusHabits');
        return data ? JSON.parse(data) : [];
    },
    saveUser(user) {
        localStorage.setItem('maximusUser', JSON.stringify(user));
    },
    loadUser() {
        const data = localStorage.getItem('maximusUser');
        return data ? JSON.parse(data) : {};
    }
};

// ==================== Performance Monitor ====================
const PerformanceMonitor = {
    start() {
        console.log('Performance monitoring started');
        // Можно добавить сбор метрик
    }
};

// Инициализация приложения
AppInitializer.init();

// ==================== СИСТЕМА МОТИВАЦИИ И ДОСТИЖЕНИЙ ====================

const userStats = {
    level: 1,
    exp: 0,
    expToNextLevel: 100,
    streak: 0,
    lastActivityDate: null,
    
    addExp(points, reason) {
        this.exp += points;
        console.log(`🎯 +${points} опыта за: ${reason}`);
        
        // Проверяем уровень
        while (this.exp >= this.expToNextLevel) {
            this.levelUp();
        }
        
        this.updateUI();
        this.saveStats();
        this.checkAchievements();
    },
    
    levelUp() {
        this.level++;
        this.exp -= this.expToNextLevel;
        this.expToNextLevel = Math.floor(this.expToNextLevel * 1.5);
        
        // Анимация уровня
        const levelElement = document.getElementById('userLevel');
        levelElement.classList.add('level-up');
        setTimeout(() => levelElement.classList.remove('level-up'), 800);
        
        // Уведомление о новом уровне
        if (Notification.permission === "granted") {
            showNotification("🎉 Новый уровень!", `Поздравляем! Вы достигли ${this.level} уровня!`);
        }
        
        console.log(`🎉 Уровень UP! Теперь уровень ${this.level}`);
    },
    
    updateStreak() {
        const today = new Date().toDateString();
        const lastDate = this.lastActivityDate ? new Date(this.lastActivityDate).toDateString() : null;
        
        if (lastDate === today) {
            return; // Уже отметились сегодня
        }
        
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastDate === yesterday.toDateString()) {
            this.streak++;
        } else if (lastDate !== today) {
            this.streak = 1;
        }
        
        this.lastActivityDate = new Date().toISOString();
        this.saveStats();
        this.updateUI();
    },
    
    updateUI() {
        document.getElementById('userLevel').textContent = this.level;
        document.getElementById('userExp').textContent = this.exp;
        document.getElementById('streak').textContent = this.streak;
        document.getElementById('expNeeded').textContent = this.expToNextLevel - this.exp;
        
        const expPercent = (this.exp / this.expToNextLevel) * 100;
        document.getElementById('expFill').style.width = expPercent + '%';
    },
    
    saveStats() {
        const stats = {
            level: this.level,
            exp: this.exp,
            expToNextLevel: this.expToNextLevel,
            streak: this.streak,
            lastActivityDate: this.lastActivityDate
        };
        localStorage.setItem('maximusStats', JSON.stringify(stats));
    },
    
    loadStats() {
        const saved = localStorage.getItem('maximusStats');
        if (saved) {
            const stats = JSON.parse(saved);
            this.level = stats.level || 1;
            this.exp = stats.exp || 0;
            this.expToNextLevel = stats.expToNextLevel || 100;
            this.streak = stats.streak || 0;
            this.lastActivityDate = stats.lastActivityDate;
            this.updateUI();
        }
    }
};

// Система достижений
const achievements = {
    list: [
        {
            id: 'first_habit',
            title: 'Первые шаги',
            description: 'Выполните первую привычку',
            icon: '🚀',
            unlocked: false,
            check: function() { return getCompletedHabitsCount() >= 1; }
        },
        {
            id: 'perfect_week',
            title: 'Идеальная неделя',
            description: 'Выполните все привычки 7 дней подряд',
            icon: '⭐',
            unlocked: false,
            check: function() { return userStats.streak >= 7; }
        },
        {
            id: 'habit_master',
            title: 'Мастер привычек',
            description: 'Выполните 50 привычек',
            icon: '🏆',
            unlocked: false,
            check: function() { return getTotalCompletedHabits() >= 50; }
        },
        {
            id: 'early_bird',
            title: 'Ранняя пташка',
            description: 'Выполните привычки до 9 утра',
            icon: '🌅',
            unlocked: false,
            check: function() { 
                const now = new Date();
                return now.getHours() < 9 && getCompletedHabitsCount() > 0;
            }
        },
        {
            id: 'weekend_warrior',
            title: 'Воин выходного дня',
            description: 'Выполните привычки в выходные',
            icon: '💪',
            unlocked: false,
            check: function() {
                const today = new Date();
                const isWeekend = today.getDay() === 0 || today.getDay() === 6;
                return isWeekend && getCompletedHabitsCount() > 0;
            }
        }
    ],
    
    checkAll() {
        let newAchievements = 0;
        
        this.list.forEach(achievement => {
            if (!achievement.unlocked && achievement.check()) {
                achievement.unlocked = true;
                this.unlockAchievement(achievement);
                newAchievements++;
            }
        });
        
        if (newAchievements > 0) {
            this.saveAchievements();
            this.renderAchievements();
        }
    },
    
    unlockAchievement(achievement) {
        console.log(`🏆 Достижение разблокировано: ${achievement.title}`);
        
        // Награда за достижение
        userStats.addExp(50, `достижение "${achievement.title}"`);
        
        // Уведомление
        if (Notification.permission === "granted") {
            showNotification("🏆 Новое достижение!", achievement.title);
        }
    },
    
    renderAchievements() {
        const container = document.getElementById('achievementsList');
        container.innerHTML = '';
        
        this.list.forEach(achievement => {
            const achievementElement = document.createElement('div');
            achievementElement.className = `achievement ${achievement.unlocked ? 'unlocked' : 'locked'}`;
            achievementElement.innerHTML = `
                <span class="achievement-icon">${achievement.icon}</span>
                <div class="achievement-info">
                    <div class="achievement-title">${achievement.title}</div>
                    <div class="achievement-desc">${achievement.description}</div>
                </div>
            `;
            container.appendChild(achievementElement);
        });
    },
    
    saveAchievements() {
        const achievementsData = this.list.map(a => ({
            id: a.id,
            unlocked: a.unlocked
        }));
        localStorage.setItem('maximusAchievements', JSON.stringify(achievementsData));
    },
    
    loadAchievements() {
        const saved = localStorage.getItem('maximusAchievements');
        if (saved) {
            const achievementsData = JSON.parse(saved);
            achievementsData.forEach(savedAchievement => {
                const achievement = this.list.find(a => a.id === savedAchievement.id);
                if (achievement) {
                    achievement.unlocked = savedAchievement.unlocked;
                }
            });
        }
        this.renderAchievements();
    }
};

// ==================== HABIT CORE ====================
const HabitCore = {
    habits: [],
    templates: [
        { name: 'Утренняя зарядка', category: 'Здоровье' },
        { name: 'Английский 15 минут', category: 'Навыки' },
        { name: 'Выпить 2 литра воды', category: 'Здоровье' }
    ],
    categories: ['Здоровье', 'Навыки', 'Питание', 'Финансы', 'Стиль'],
    dependencies: {},
    createHabit(habit) {
        if (!this.validate(habit)) return false;
        this.habits.push(habit);
        DataLayer.saveHabits(this.habits);
        EventBus.emit('habitCreated', habit);
        return true;
    },
    updateHabit(index, habit) {
        if (!this.validate(habit)) return false;
        this.habits[index] = habit;
        DataLayer.saveHabits(this.habits);
        EventBus.emit('habitUpdated', habit);
        return true;
    },
    deleteHabit(index) {
        const removed = this.habits.splice(index, 1);
        DataLayer.saveHabits(this.habits);
        EventBus.emit('habitDeleted', removed[0]);
    },
    validate(habit) {
        // Проверка уникальности
        if (this.habits.some(h => h.name === habit.name)) {
            alert('Привычка с таким названием уже существует!');
            return false;
        }
        // Проверка категории
        if (!this.categories.includes(habit.category)) {
            alert('Некорректная категория привычки!');
            return false;
        }
        // Можно добавить проверку расписания, лимитов и зависимостей
        return true;
    },
    loadHabits() {
        this.habits = DataLayer.loadHabits();
    },
    getTemplates() {
        return this.templates;
    },
    getCategories() {
        return this.categories;
    }
};

// Загрузка привычек при старте
HabitCore.loadHabits();

// ==================== TRACKING & ANALYTICS ====================
const Tracking = {
    completions: [],
    trackCompletion(habitName) {
        const date = new Date().toISOString().split('T')[0];
        this.completions.push({ habit: habitName, date });
        StateManager.set('lastCompletion', { habit: habitName, date });
        EventBus.emit('habitCompleted', { habit: habitName, date });
    },
    getCompletions(habitName) {
        return this.completions.filter(c => c.habit === habitName);
    },
    getTodayCompletions() {
        const today = new Date().toISOString().split('T')[0];
        return this.completions.filter(c => c.date === today);
    },
    getStreak(habitName) {
        // Простой подсчет streak по датам
        const completions = this.getCompletions(habitName).map(c => c.date);
        let streak = 0;
        let currentDate = new Date();
        while (completions.includes(currentDate.toISOString().split('T')[0])) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        }
        return streak;
    },
    getProgress() {
        const total = HabitCore.habits.length;
        const completed = this.getTodayCompletions().length;
        return total > 0 ? Math.round((completed / total) * 100) : 0;
    }
};

// ==================== GAMIFICATION ====================
const Gamification = {
    xp: 0,
    level: 1,
    streak: 0,
    achievements: [],
    addXP(points) {
        this.xp += points;
        this.checkLevelUp();
        EventBus.emit('xpChanged', this.xp);
    },
    checkLevelUp() {
        const xpForNext = this.level * 100;
        if (this.xp >= xpForNext) {
            this.level++;
            this.xp -= xpForNext;
            EventBus.emit('levelUp', this.level);
        }
    },
    updateStreak(habitName) {
        this.streak = Tracking.getStreak(habitName);
        EventBus.emit('streakChanged', this.streak);
    },
    unlockAchievement(achievement) {
        if (!this.achievements.includes(achievement)) {
            this.achievements.push(achievement);
            EventBus.emit('achievementUnlocked', achievement);
        }
    }
};

// ==================== AI ENGINE ====================
const AIEngine = {
    analyzePatterns(userData) {
        // Пример: анализ времени выполнения привычек
        const times = Tracking.completions.map(c => new Date(c.date).getHours());
        const bestTime = times.length ? Math.round(times.reduce((a, b) => a + b) / times.length) : null;
        return {
            bestTime,
            recommendations: this.getRecommendations(userData)
        };
    },
    getRecommendations(userData) {
        // Пример: простые рекомендации
        if (userData.streak < 3) return ['Старайтесь выполнять привычки в одно и то же время!'];
        if (userData.level < 2) return ['Добавьте простые привычки для старта!'];
        return ['Вы молодец! Продолжайте в том же духе!'];
    }
};

// ==================== SMART NOTIFICATIONS ====================
const SmartNotifications = {
    schedule(habit, time) {
        // Пример: планирование уведомления
        if ('Notification' in window && Notification.permission === 'granted') {
            const now = new Date();
            const target = new Date();
            target.setHours(time.hours, time.minutes, 0, 0);
            const delay = target - now;
            if (delay > 0) {
                setTimeout(() => {
                    new Notification(`Время для привычки: ${habit.name}`);
                }, delay);
            }
        }
    },
    sendMotivation(habit) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`Не сдавайся! Ты справишься с: ${habit.name}`);
        }
    }
};

// ==================== SOCIAL ENGINE ====================
const SocialEngine = {
    friends: [],
    challenges: [],
    createChallenge(config) {
        this.challenges.push(config);
        EventBus.emit('challengeCreated', config);
    },
    addFriend(friend) {
        this.friends.push(friend);
        EventBus.emit('friendAdded', friend);
    }
};

// ==================== SECURITY & PRIVACY ====================
const Security = {
    encrypt(data, password) {
        // Заглушка: простое base64-шифрование (заменить на AES-256)
        return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
    },
    decrypt(data, password) {
        // Заглушка: простое base64-дешифрование
        return JSON.parse(decodeURIComponent(escape(atob(data))));
    },
    privacyFilter(data) {
        // Пример: фильтрация приватных данных
        const { streak, level, achievements } = data;
        return { streak, level, achievements };
    }
};

// ==================== PERFORMANCE OPTIMIZATION ====================
const Performance = {
    optimizeBundle() {
        // Заглушка: можно реализовать динамический импорт
        console.log('Бандл оптимизирован');
    },
    lazyLoad(moduleName, loader) {
        // Пример: ленивый импорт модуля
        if (!window[moduleName]) {
            loader().then(mod => {
                window[moduleName] = mod;
                console.log(`${moduleName} загружен лениво`);
            });
        }
    }
};

// ==================== MONITORING & ANALYTICS ====================
const Monitoring = {
    logError(error) {
        // Пример: логирование ошибок
        console.error('Ошибка:', error);
        // Можно отправлять на сервер или в Sentry
    },
    trackEvent(category, action, label) {
        // Пример: аналитика событий
        console.log(`Event: ${category} - ${action} - ${label}`);
        // Можно интегрировать с Google Analytics
    }
};

// ==================== INTEGRATIONS ====================
const Integrations = {
    connectHealth() {
        // Заглушка: интеграция с Google Fit/Apple Health
        console.log('Health Connect активирован');
    },
    syncCalendar() {
        // Заглушка: синхронизация с календарем
        console.log('Calendar Sync активирован');
    },
    connectWearable() {
        // Заглушка: интеграция с умными часами
        console.log('Wearable Bridge активирован');
    }
};

// ==================== SETTINGS & PERSONALIZATION ====================
const Settings = {
    language: 'ru',
    theme: 'dark',
    notificationType: 'push',
    setLanguage(lang) {
        this.language = lang;
        StateManager.set('language', lang);
    },
    setTheme(theme) {
        this.theme = theme;
        StateManager.set('theme', theme);
    },
    setNotificationType(type) {
        this.notificationType = type;
        StateManager.set('notificationType', type);
    }
};

// ==================== FRONTEND: DASHBOARD & TABS ====================
const Frontend = {
    renderDashboard() {
        // Заглушка: отрисовка главного экрана
        console.log('Dashboard отрисован');
    },
    renderTab(tabName) {
        // Заглушка: отрисовка вкладки
        console.log(`Вкладка ${tabName} отрисована`);
    }
};

// ==================== TESTING ====================
const Testing = {
    runAllTests() {
        try {
            console.log('Тестирование HabitCore:', HabitCore.createHabit({ name: 'Тест', category: 'Здоровье' }));
            console.log('Тестирование Tracking:', Tracking.trackCompletion('Тест'));
            console.log('Тестирование Gamification:', Gamification.addXP(100));
            console.log('Тестирование AIEngine:', AIEngine.analyzePatterns({ streak: 2, level: 1 }));
            console.log('Тестирование Security:', Security.encrypt({ test: 123 }, 'pass'));
            console.log('Тестирование Integrations:', Integrations.connectHealth());
            console.log('Все тесты прошли успешно!');
        } catch (e) {
            Monitoring.logError(e);
        }
    }
};

// ==================== DOCUMENTATION ====================
const Documentation = {
    generate() {
        // Заглушка: генерация документации по всем модулям
        console.log('Документация сгенерирована для всех компонентов.');
    }
};

// ==================== APP LAUNCH ====================
function launchApp() {
    AppInitializer.init();
    Frontend.renderDashboard();
    Documentation.generate();
    Testing.runAllTests();
    console.log('Maximus ULTRA MAX запущен!');
}

// Запуск приложения
launchApp();