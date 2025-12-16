const ApiService = {
    API_KEYS: {
        OPENWEATHER: 'e2fc24afa1b9e850e3c88ece8b66625e'
    },
    
    // Убираем CORS прокси - используем API без CORS ограничений
    fetchWeather: async function(lat, lon) {
        try {
            // OpenWeatherMap обычно работает без CORS проблем
            const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${this.API_KEYS.OPENWEATHER}&units=metric&lang=ru`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error('Weather API error');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Weather API error:', error);
            // Возвращаем тестовые данные если API не работает
            return this.getMockWeatherData(lat, lon);
        }
    },
    
    fetchCurrencyRates: async function() {
        try {
            // Используем API ЦБ РФ (без CORS ограничений)
            const response = await fetch('https://www.cbr-xml-daily.ru/daily_json.js');
            
            if (!response.ok) {
                throw new Error('Currency API error');
            }
            
            const data = await response.json();
            
            // Курсы ЦБ РФ возвращаются в формате: 1 USD = X RUB
            // Нужно правильно обработать данные
            const usdRate = data.Valute.USD.Value.toFixed(2);
            const eurRate = data.Valute.EUR.Value.toFixed(2);
            
            // Рассчитываем изменение в процентах
            const usdChange = ((data.Valute.USD.Value - data.Valute.USD.Previous) / data.Valute.USD.Previous * 100).toFixed(2);
            const eurChange = ((data.Valute.EUR.Value - data.Valute.EUR.Previous) / data.Valute.EUR.Previous * 100).toFixed(2);
            
            return {
                rates: {
                    USD: parseFloat(usdRate),
                    EUR: parseFloat(eurRate)
                },
                changes: {
                    USD: parseFloat(usdChange),
                    EUR: parseFloat(eurChange)
                }
            };
        } catch (error) {
            console.error('Currency API error:', error);
            // Возвращаем тестовые данные если API не работает
            return this.getMockCurrencyData();
        }
    },
    
    fetchRandomQuote: async function() {
        try {
            // Используем другой API для цитат
            const response = await fetch('https://favqs.com/api/qotd');
            
            if (!response.ok) {
                throw new Error('Quote API error');
            }
            
            const data = await response.json();
            return {
                content: data.quote.body,
                author: data.quote.author || 'Неизвестный автор'
            };
        } catch (error) {
            console.error('Quote API error:', error);
            // Используем запасной вариант
            return this.getRandomLocalQuote();
        }
    },
    
    fetchJoke: async function() {
        try {
            // Альтернативный виджет - шутки
            const response = await fetch('https://official-joke-api.appspot.com/random_joke');
            
            if (!response.ok) {
                throw new Error('Joke API error');
            }
            
            const data = await response.json();
            return {
                setup: data.setup,
                punchline: data.punchline,
                type: 'joke'
            };
        } catch (error) {
            console.error('Joke API error:', error);
            return this.getRandomJoke();
        }
    },
    
    fetchCatFact: async function() {
        try {
            // Виджет с фактами о котах
            const response = await fetch('https://catfact.ninja/fact');
            
            if (!response.ok) {
                throw new Error('Cat fact API error');
            }
            
            const data = await response.json();
            return {
                fact: data.fact,
                length: data.length,
                type: 'cat_fact'
            };
        } catch (error) {
            console.error('Cat fact API error:', error);
            return this.getRandomCatFact();
        }
    },
    
    fetchNews: async function() {
        try {
            // Виджет с новостями (используем News API через прокси)
            const response = await fetch('https://newsapi.org/v2/top-headlines?country=ru&apiKey=demo&pageSize=3');
            
            if (!response.ok) {
                throw new Error('News API error');
            }
            
            const data = await response.json();
            return data.articles.slice(0, 3); // Берем только 3 новости
        } catch (error) {
            console.error('News API error:', error);
            return this.getMockNews();
        }
    },
    
    getCurrentPosition: function() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
            }
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                timeout: 5000,
                maximumAge: 60000
            });
        });
    },
    
    // Запасные данные на случай если API не работает
    getMockWeatherData: function(lat, lon) {
        const cities = {
            '55.7558,37.6173': { name: 'Москва', temp: 15, description: 'облачно' },
            '59.9343,30.3351': { name: 'Санкт-Петербург', temp: 12, description: 'дождь' },
            '56.4977,84.9744': { name: 'Томск', temp: 8, description: 'ясно' }
        };
        
        const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
        const cityData = cities[key] || { name: 'Город', temp: 20, description: 'солнечно' };
        
        return {
            name: cityData.name,
            main: { 
                temp: cityData.temp + Math.random() * 5 - 2.5,
                feels_like: cityData.temp + Math.random() * 3 - 1.5,
                humidity: Math.floor(30 + Math.random() * 50)
            },
            weather: [{ description: cityData.description, icon: '01d' }],
            wind: { speed: (1 + Math.random() * 5).toFixed(1) }
        };
    },
    
    getMockCurrencyData: function() {
        const baseRate = 90 + Math.random() * 10;
        return {
            rates: {
                USD: (baseRate + Math.random() * 2).toFixed(2),
                EUR: (baseRate * 1.1 + Math.random() * 2).toFixed(2)
            },
            changes: {
                USD: (Math.random() * 2 - 1).toFixed(2),
                EUR: (Math.random() * 2 - 1).toFixed(2)
            }
        };
    },
    
    getRandomLocalQuote: function() {
        const quotes = [
            { content: "Лучший способ начать делать — перестать говорить и начать делать.", author: "Уолт Дисней" },
            { content: "Единственный способ делать великие дела — любить то, что ты делаешь.", author: "Стив Джобс" },
            { content: "Успех — это способность идти от неудачи к неудаче, не теряя энтузиазма.", author: "Уинстон Черчилль" },
            { content: "Если вы думаете, что вы слишком малы, чтобы что-то изменить, попробуйте спать с комаром.", author: "Далай-лама" },
            { content: "Не откладывай на завтра то, что можешь сделать сегодня.", author: "Бенджамин Франклин" }
        ];
        
        return quotes[Math.floor(Math.random() * quotes.length)];
    },
    
    getRandomJoke: function() {
        const jokes = [
            { setup: "Почему программисты не любят природу?", punchline: "В ней слишком много багов." },
            { setup: "Как называют программиста на пляже?", punchline: "Отдыхающий на C#." },
            { setup: "Сколько программистов нужно, чтобы вкрутить лампочку?", punchline: "Ни одного, это hardware проблема." }
        ];
        
        return jokes[Math.floor(Math.random() * jokes.length)];
    },
    
    getRandomCatFact: function() {
        const facts = [
            "Кошки спят около 16 часов в день.",
            "У кошек более 20 мышц, контролирующих уши.",
            "Кошки могут издавать около 100 различных звуков.",
            "Усы кошек помогают им ориентироваться в пространстве.",
            "Кошки не чувствуют сладкий вкус."
        ];
        
        return { fact: facts[Math.floor(Math.random() * facts.length)], length: 50 };
    },
    
    getMockNews: function() {
        return [
            { title: "Новости загружаются...", description: "Пожалуйста, подождите" },
            { title: "Обновление данных", description: "Скоро появятся актуальные новости" }
        ];
    }
};