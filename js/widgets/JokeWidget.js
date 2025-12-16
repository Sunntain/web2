class JokeWidget {
    constructor() {
        console.log('JokeWidget инициализирован');
    }

    async initialize(widgetId) {
        await this.update(widgetId);
    }

    async update(widgetId) {
        try {
            const jokeData = await ApiService.fetchJoke();
            this.render(widgetId, jokeData);
        } catch (error) {
            console.error('Joke error:', error);
            this.showError(widgetId, 'Не удалось загрузить шутку');
        }
    }

    render(widgetId, jokeData) {
        const content = document.getElementById(`${widgetId}-content`);
        
        content.innerHTML = `
            <div class="joke-container" style="text-align: center;">
                <div class="joke-setup" style="font-size: 1.1rem; margin-bottom: 1rem; font-weight: 500;">
                    ${jokeData.setup}
                </div>
                <div class="joke-punchline" style="font-size: 1.2rem; font-weight: bold; color: var(--accent-primary);">
                    ${jokeData.punchline}
                </div>
                <div style="margin-top: 1.5rem;">
                    <button class="btn btn-primary next-joke-btn">Следующая шутка</button>
                </div>
            </div>
        `;

        content.querySelector('.next-joke-btn').addEventListener('click', () => this.update(widgetId));
    }
    
    showError(widgetId, message) {
        const content = document.getElementById(`${widgetId}-content`);
        content.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
                <div>😂</div>
                <div>${message}</div>
                <div style="margin-top: 1rem;">
                    <button class="btn btn-primary retry-btn">Попробовать снова</button>
                </div>
            </div>
        `;
        
        content.querySelector('.retry-btn').addEventListener('click', () => this.update(widgetId));
    }
}