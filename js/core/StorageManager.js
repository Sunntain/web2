// Убираем export
class StorageManager {
    constructor() {
        this.storageKey = 'dashboard-widgets';
    }

    saveWidgets(widgets) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(widgets));
            console.log('Конфигурация дашборда сохранена:', widgets);
        } catch (error) {
            console.error('Ошибка сохранения конфигурации:', error);
        }
    }

    loadWidgets() {
        try {
            const savedWidgets = localStorage.getItem(this.storageKey);
            return savedWidgets ? JSON.parse(savedWidgets) : [];
        } catch (error) {
            console.error('Ошибка загрузки конфигурации:', error);
            return [];
        }
    }

    saveNotes(widgetId, notes) {
        try {
            localStorage.setItem(`notes-${widgetId}`, JSON.stringify(notes));
        } catch (error) {
            console.error('Ошибка сохранения заметок:', error);
        }
    }

    loadNotes(widgetId) {
        try {
            const savedNotes = localStorage.getItem(`notes-${widgetId}`);
            return savedNotes ? JSON.parse(savedNotes) : [];
        } catch (error) {
            console.error('Ошибка загрузки заметок:', error);
            return [];
        }
    }

    removeWidgetData(widgetId) {
        try {
            localStorage.removeItem(`notes-${widgetId}`);
        } catch (error) {
            console.error('Ошибка удаления данных виджета:', error);
        }
    }
}