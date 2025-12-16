class QuoteWidget {
    constructor() {
        console.log('QuoteWidget инициализирован');
    }

    async initialize(widgetId) {
        await this.update(widgetId);
    }

    async update(widgetId) {
        try {
            const quoteData = await ApiService.fetchRandomQuote();
            this.render(widgetId, quoteData);
        } catch (error) {
            console.error('Quote error:', error);
            this.showError(widgetId, 'Не удалось загрузить цитату');
        }
    }

    render(widgetId, quoteData) {
        const content = document.getElementById(`${widgetId}-content`);
        
        content.innerHTML = `
            <div class="quote-content">"${quoteData.content}"</div>
            <div class="quote-author">— ${quoteData.author}</div>
            <div style="text-align: center; margin-top: 1.5rem;">
                <button class="btn btn-primary next-quote-btn">Следующая цитата</button>
            </div>
        `;

        const nextBtn = content.querySelector('.next-quote-btn');
        nextBtn.addEventListener('click', () => this.update(widgetId));
    }
    
    showError(widgetId, message) {
        const content = document.getElementById(`${widgetId}-content`);
        content.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
                <div>💭</div>
                <div>${message}</div>
                <div style="margin-top: 1rem;">
                    <button class="btn btn-primary retry-btn">Попробовать снова</button>
                </div>
            </div>
        `;
        
        content.querySelector('.retry-btn').addEventListener('click', () => this.update(widgetId));
    }
}