// Виджет таймера Pomodoro
class TimerWidget {
    constructor() {
        this.timers = new Map();
        console.log('TimerWidget инициализирован');
    }

    initialize(widgetId) {
        this.timers.set(widgetId, {
            time: 25 * 60, // 25 минут в секундах
            isRunning: false,
            interval: null,
            isWorkTime: true
        });
        
        const content = document.getElementById(`${widgetId}-content`);
        content.innerHTML = `
            <div class="timer-display">25:00</div>
            <div class="timer-mode">Время работы</div>
            <div class="timer-controls">
                <button class="btn btn-primary start-btn">Старт</button>
                <button class="btn pause-btn">Пауза</button>
                <button class="btn btn-danger reset-btn">Сброс</button>
            </div>
        `;

        this.addEventListeners(widgetId);
        this.updateDisplay(widgetId);
    }

    addEventListeners(widgetId) {
        const widget = document.getElementById(widgetId);
        const startBtn = widget.querySelector('.start-btn');
        const pauseBtn = widget.querySelector('.pause-btn');
        const resetBtn = widget.querySelector('.reset-btn');

        startBtn.addEventListener('click', () => this.startTimer(widgetId));
        pauseBtn.addEventListener('click', () => this.pauseTimer(widgetId));
        resetBtn.addEventListener('click', () => this.resetTimer(widgetId));
    }

    startTimer(widgetId) {
        const timer = this.timers.get(widgetId);
        if (!timer || timer.isRunning) return;
        
        timer.isRunning = true;
        timer.interval = setInterval(() => {
            timer.time--;
            this.updateDisplay(widgetId);
            
            if (timer.time <= 0) {
                this.timerComplete(widgetId);
            }
        }, 1000);
    }

    pauseTimer(widgetId) {
        const timer = this.timers.get(widgetId);
        if (timer && timer.isRunning) {
            timer.isRunning = false;
            clearInterval(timer.interval);
        }
    }

    resetTimer(widgetId) {
        const timer = this.timers.get(widgetId);
        if (timer) {
            timer.isRunning = false;
            timer.time = timer.isWorkTime ? 25 * 60 : 5 * 60;
            clearInterval(timer.interval);
            this.updateDisplay(widgetId);
        }
    }

    updateDisplay(widgetId) {
        const timer = this.timers.get(widgetId);
        if (!timer) return;
        
        const display = document.querySelector(`#${widgetId} .timer-display`);
        const modeText = document.querySelector(`#${widgetId} .timer-mode`);
        
        if (display) {
            display.textContent = Helpers.formatTime(timer.time);
        }
        
        if (modeText) {
            modeText.textContent = timer.isWorkTime ? 'Время работы' : 'Время перерыва';
            modeText.style.color = timer.isWorkTime ? 'var(--accent-primary)' : 'var(--accent-success)';
        }
    }

    timerComplete(widgetId) {
        const timer = this.timers.get(widgetId);
        if (timer) {
            timer.isRunning = false;
            clearInterval(timer.interval);
            
            // Переключаем между работой и перерывом
            timer.isWorkTime = !timer.isWorkTime;
            timer.time = timer.isWorkTime ? 25 * 60 : 5 * 60;
            
            this.updateDisplay(widgetId);
            
            // Уведомление
            const message = timer.isWorkTime ? 
                'Перерыв завершен! Время работать!' : 
                'Работа завершена! Время отдохнуть!';
            
            Helpers.showNotification('Таймер завершен!', message);
        }
    }

    remove(widgetId) {
        const timer = this.timers.get(widgetId);
        if (timer && timer.interval) {
            clearInterval(timer.interval);
        }
        this.timers.delete(widgetId);
    }
}