class CurrencyWidget {
    constructor() {
        console.log('CurrencyWidget инициализирован');
    }

    async initialize(widgetId) {
        await this.update(widgetId);
    }

    async update(widgetId) {
        try {
            const currencyData = await ApiService.fetchCurrencyRates();
            this.render(widgetId, currencyData);
        } catch (error) {
            console.error('Currency error:', error);
            this.showError(widgetId, 'Не удалось загрузить курсы валют');
        }
    }

    render(widgetId, currencyData) {
        const content = document.getElementById(`${widgetId}-content`);
        const usd = currencyData.rates.USD;
        const eur = currencyData.rates.EUR;
        const usdChange = currencyData.changes.USD;
        const eurChange = currencyData.changes.EUR;
        
        content.innerHTML = `
            <div class="currency-list">
                <div class="currency-item">
                    <span class="currency-name">USD/RUB</span>
                    <span class="currency-rate">${usd} ₽</span>
                    <span class="currency-change ${usdChange >= 0 ? 'positive' : 'negative'}">
                        ${usdChange >= 0 ? '+' : ''}${usdChange}%
                    </span>
                </div>
                <div class="currency-item">
                    <span class="currency-name">EUR/RUB</span>
                    <span class="currency-rate">${eur} ₽</span>
                    <span class="currency-change ${eurChange >= 0 ? 'positive' : 'negative'}">
                        ${eurChange >= 0 ? '+' : ''}${eurChange}%
                    </span>
                </div>
                <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.5rem; text-align: center;">
                    Данные ЦБ РФ • Обновлено: ${new Date().toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'})}
                </div>
            </div>
        `;
    }
    
    showError(widgetId, message) {
        const content = document.getElementById(`${widgetId}-content`);
        content.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
                <div>📈</div>
                <div>${message}</div>
                <div style="margin-top: 1rem;">
                    <button class="btn btn-primary retry-btn">Попробовать снова</button>
                </div>
            </div>
        `;
        
        content.querySelector('.retry-btn').addEventListener('click', () => this.update(widgetId));
    }
}