// Главный файл приложения
document.addEventListener('DOMContentLoaded', function() {
    // Создаем экземпляр WidgetManager
    const widgetManager = new WidgetManager();
    
    // Делаем доступным глобально для отладки
    window.widgetManager = widgetManager;
    console.log('Приложение запущено!');
});