class WeatherWidget {
    constructor() {
        console.log('WeatherWidget инициализирован');
    }

    async initialize(widgetId) {
        await this.update(widgetId);
    }

    async update(widgetId) {
        try {
            let lat = 55.7558; // Москва по умолчанию
            let lon = 37.6173;

            try {
                const position = await ApiService.getCurrentPosition();
                lat = position.coords.latitude;
                lon = position.coords.longitude;
            } catch (geoError) {
                console.log('Геолокация недоступна, используем Москву');
            }

            const weatherData = await ApiService.fetchWeather(lat, lon);
            this.render(widgetId, weatherData);
        } catch (error) {
            console.error('Weather error:', error);
            throw new Error('Не удалось загрузить погоду');
        }
    }

    render(widgetId, data) {
        const content = document.getElementById(`${widgetId}-content`);
        const temp = Math.round(data.main.temp);
        const description = data.weather[0].description;
        const city = data.name;
        const icon = Helpers.getWeatherIcon(data.weather[0].icon);
        const humidity = data.main.humidity;
        const windSpeed = data.wind.speed;
        const feelsLike = Math.round(data.main.feels_like);
        
        content.innerHTML = `
            <div class="weather-info">
                <div class="weather-icon">${icon}</div>
                <div>
                    <div class="weather-temp">${temp}°C</div>
                    <div class="weather-desc">${description}</div>
                    <div><strong>${city}</strong></div>
                </div>
            </div>
            <div class="weather-details">
                <span>💧 ${humidity}%</span>
                <span>💨 ${windSpeed} м/с</span>
                <span>🌡️ Ощущается как ${feelsLike}°C</span>
            </div>
        `;
    }
}