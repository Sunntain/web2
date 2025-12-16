// Убираем все импорты в начале файла
// Вместо них будем использовать глобальные классы

class WidgetManager {
    constructor() {
        this.widgetsGrid = document.getElementById('widgetsGrid');
        this.widgetsModal = document.getElementById('widgetsModal');
        this.availableWidgets = document.getElementById('availableWidgets');
        this.showModalBtn = document.getElementById('showWidgetsModal');
        this.closeModalBtn = document.getElementById('closeModal');
        
        this.availableWidgetsList = [
            { type: 'weather', name: 'Погода', description: 'Текущая погода по вашему местоположению' },
            { type: 'currency', name: 'Курсы валют', description: 'Актуальные курсы USD и EUR' },
            { type: 'quote', name: 'Случайная цитата', description: 'Интересные цитаты и факты' },
            { type: 'timer', name: 'Таймер Pomodoro', description: 'Таймер для продуктивной работы' },
            { type: 'notes', name: 'Заметки', description: 'Создавайте и управляйте заметками' },
            { type: 'tic-tac-toe', name: 'Крестики-нолики', description: 'Классическая игра для двух игроков' },
            { type: 'joke', name: 'Случайная шутка', description: 'Смешные шутки для поднятия настроения' }
        ];

        // Используем глобальные классы
        this.storageManager = new StorageManager();
        this.dragManager = new DragManager(this);
        this.weatherWidget = new WeatherWidget();
        this.currencyWidget = new CurrencyWidget();
        this.quoteWidget = new QuoteWidget();
        this.timerWidget = new TimerWidget();
        this.notesWidget = new NotesWidget();
        this.ticTacToeWidget = new TicTacToeWidget();
        this.jokeWidget = new JokeWidget();
        this.init();
    }
    
    init() {
        this.showModalBtn.addEventListener('click', () => this.showWidgetsModal());
        this.closeModalBtn.addEventListener('click', () => this.hideWidgetsModal());
        this.widgetsModal.addEventListener('click', (e) => {
            if (e.target === this.widgetsModal) this.hideWidgetsModal();
        });
        
        this.renderAvailableWidgets();
        this.loadWidgetsFromStorage();
        this.dragManager.init();

        // Запрос разрешения на уведомления
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }

        console.log('WidgetManager инициализирован');
    }
    
    renderAvailableWidgets() {
        this.availableWidgets.innerHTML = this.availableWidgetsList.map(widget => `
            <div class="available-widget" data-type="${widget.type}">
                <h3>${widget.name}</h3>
                <p>${widget.description}</p>
            </div>
        `).join('');

        // Добавляем обработчики событий после рендера
        this.availableWidgets.querySelectorAll('.available-widget').forEach(widget => {
            widget.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                this.addWidget(type);
            });
        });
    }
    
    showWidgetsModal() {
        this.widgetsModal.classList.add('show');
    }
    
    hideWidgetsModal() {
        this.widgetsModal.classList.remove('show');
    }
    
    addWidget(type) {
        this.hideWidgetsModal();
        
        const widgetConfig = {
            type: type,
            id: `widget-${Date.now()}`,
            title: this.availableWidgetsList.find(w => w.type === type)?.name || 'Виджет'
        };
        
        this.createWidget(widgetConfig);
        this.saveWidgetsToStorage();
    }
    
    createWidget(config) {
        const widget = document.createElement('div');
        widget.className = `widget widget-${config.type}`;
        widget.id = config.id;
        widget.draggable = true;
        widget.dataset.widgetId = config.id;
        widget.dataset.widgetType = config.type;
        
        const widgetContent = this.getWidgetContent(config);
        widget.innerHTML = widgetContent;
        
        this.widgetsGrid.appendChild(widget);
        
        // Инициализация виджета
        this.initializeWidget(config.type, config.id);
        
        return config.id;
    }
    
    getWidgetContent(config) {
        const baseStructure = `
            <div class="drag-handle" title="Перетащите для изменения порядка"></div>
            <div class="widget-header">
                <h3 class="widget-title">${config.title}</h3>
                <div class="widget-actions">
                    <button class="widget-btn update-btn" title="Обновить">🔄</button>
                    <button class="widget-btn delete-btn" title="Удалить">🗑️</button>
                </div>
            </div>
            <div class="widget-content" id="${config.id}-content">
                ${this.getWidgetInitialContent(config.type)}
            </div>
        `;
        
        return baseStructure;
    }
    
    getWidgetInitialContent(type) {
        return `
            <div class="loading">
                <div class="spinner"></div>
                <div class="loading-text">Загрузка...</div>
            </div>
        `;
    }
    
    initializeWidget(type, widgetId) {
        const widget = document.getElementById(widgetId);
        const updateBtn = widget.querySelector('.update-btn');
        const deleteBtn = widget.querySelector('.delete-btn');

        updateBtn.addEventListener('click', () => this.updateWidget(widgetId));
        deleteBtn.addEventListener('click', () => this.removeWidget(widgetId));

        // Инициализируем drag & drop для этого виджета
        this.dragManager.setupWidgetDrag(widget);

        // Делегируем инициализацию конкретному виджету
        switch (type) {
            case 'weather':
                this.weatherWidget.initialize(widgetId);
                break;
            case 'currency':
                this.currencyWidget.initialize(widgetId);
                break;
            case 'quote':
                this.quoteWidget.initialize(widgetId);
                break;
            case 'timer':
                this.timerWidget.initialize(widgetId);
                break;
            case 'notes':
                this.notesWidget.initialize(widgetId);
                break;
            case 'tic-tac-toe':
                this.ticTacToeWidget.initialize(widgetId);
                break;
        }
    }
    
    async updateWidget(widgetId) {
        const widget = document.getElementById(widgetId);
        const type = widget.className.split(' ')[1].replace('widget-', '');
        const content = document.getElementById(`${widgetId}-content`);
        
        // Показываем индикатор загрузки
        content.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <div class="loading-text">Обновление...</div>
            </div>
        `;
        
        // Отключаем кнопки на время загрузки
        const buttons = widget.querySelectorAll('.widget-btn');
        buttons.forEach(btn => btn.disabled = true);
        
        try {
            switch (type) {
                case 'weather':
                    await this.weatherWidget.update(widgetId);
                    break;
                case 'currency':
                    await this.currencyWidget.update(widgetId);
                    break;
                case 'quote':
                    await this.quoteWidget.update(widgetId);
                    break;
                case 'tic-tac-toe':
                    this.ticTacToeWidget.resetGame(widgetId);
                    break;
                // Таймер и заметки не требуют обновления данных
            }
        } catch (error) {
            console.error('Error updating widget:', error);
            this.showError(widgetId, 'Ошибка обновления данных');
        } finally {
            // Включаем кнопки обратно
            buttons.forEach(btn => btn.disabled = false);
        }
    }
    
    removeWidget(widgetId) {
        const widget = document.getElementById(widgetId);
        if (widget && confirm('Удалить этот виджет?')) {
            widget.classList.add('widget-removing');
            
            setTimeout(() => {
                if (widget.parentNode) {
                    widget.parentNode.removeChild(widget);
                    this.saveWidgetsToStorage();
                    
                    // Также удаляем связанные данные
                    this.notesWidget.remove(widgetId);
                    this.timerWidget.remove(widgetId);
                    this.ticTacToeWidget.remove(widgetId);
                }
            }, 300);
        }
    }
    
    showError(widgetId, message) {
        const content = document.getElementById(`${widgetId}-content`);
        content.innerHTML = `
            <div class="error">
                ${message}
                <div style="margin-top: 0.5rem;">
                    <button class="btn btn-primary retry-btn">Попробовать снова</button>
                </div>
            </div>
        `;

        // Добавляем обработчик для кнопки повтора
        const retryBtn = content.querySelector('.retry-btn');
        retryBtn.addEventListener('click', () => this.updateWidget(widgetId));
    }
    
    saveWidgetsToStorage() {
        const widgets = [];
        const widgetElements = this.widgetsGrid.querySelectorAll('.widget');
        
        widgetElements.forEach(widget => {
            const type = widget.dataset.widgetType;
            const id = widget.id;
            const title = widget.querySelector('.widget-title').textContent;
            widgets.push({ type, id, title });
        });
        
        this.storageManager.saveWidgets(widgets);
    }
    
    loadWidgetsFromStorage() {
        const widgets = this.storageManager.loadWidgets();
        if (widgets && widgets.length > 0) {
            console.log('Загружена конфигурация дашборда:', widgets);
            widgets.forEach(widgetConfig => {
                this.createWidget(widgetConfig);
            });
        }
    }

    // Метод для перестановки виджетов
    moveWidget(widgetId, newIndex) {
        const widget = document.getElementById(widgetId);
        const widgets = Array.from(this.widgetsGrid.children);
        const currentIndex = widgets.indexOf(widget);
        
        if (currentIndex !== -1 && newIndex >= 0 && newIndex < widgets.length) {
            if (newIndex > currentIndex) {
                this.widgetsGrid.insertBefore(widget, widgets[newIndex].nextSibling);
            } else {
                this.widgetsGrid.insertBefore(widget, widgets[newIndex]);
            }
            this.saveWidgetsToStorage();
        }
    }
}