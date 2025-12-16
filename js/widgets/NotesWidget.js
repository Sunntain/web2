// Виджет заметок
class NotesWidget {
    constructor() {
        this.notes = new Map();
        console.log('NotesWidget инициализирован');
    }

    initialize(widgetId) {
        this.loadNotes(widgetId);
    }

    loadNotes(widgetId) {
        const savedNotes = StorageManager.prototype.loadNotes(widgetId);
        this.notes.set(widgetId, savedNotes);
        this.render(widgetId);
    }

    addNote(widgetId) {
        const input = document.querySelector(`#${widgetId} .note-input`);
        const text = input.value.trim();
        
        if (text) {
            const notes = this.notes.get(widgetId) || [];
            notes.unshift({ 
                id: Date.now(), 
                text: text, 
                date: new Date().toLocaleString('ru-RU') 
            });
            this.notes.set(widgetId, notes);
            
            input.value = '';
            this.saveNotes(widgetId);
            this.render(widgetId);
        }
    }

    deleteNote(widgetId, noteId) {
        const notes = this.notes.get(widgetId) || [];
        const updatedNotes = notes.filter(note => note.id !== noteId);
        this.notes.set(widgetId, updatedNotes);
        
        this.saveNotes(widgetId);
        this.render(widgetId);
    }

    render(widgetId) {
        const content = document.getElementById(`${widgetId}-content`);
        const notes = this.notes.get(widgetId) || [];
        
        content.innerHTML = `
            <div class="notes-list">
                ${notes.length > 0 ? 
                    notes.map(note => `
                        <div class="note-item">
                            <div class="note-text">
                                <div>${note.text}</div>
                                <div style="font-size: 0.7rem; color: var(--text-muted);">${note.date}</div>
                            </div>
                            <div class="note-actions">
                                <button class="widget-btn delete-note-btn" data-note-id="${note.id}">🗑️</button>
                            </div>
                        </div>
                    `).join('') : 
                    '<div style="text-align: center; color: var(--text-muted); padding: 2rem;">Пока нет заметок</div>'
                }
            </div>
            <div class="add-note-form">
                <input type="text" class="note-input" placeholder="Введите заметку..." maxlength="100">
                <button class="btn btn-primary add-note-btn">Добавить</button>
            </div>
        `;
        
        this.addEventListeners(widgetId);
    }

    addEventListeners(widgetId) {
        const widget = document.getElementById(widgetId);
        const addBtn = widget.querySelector('.add-note-btn');
        const input = widget.querySelector('.note-input');
        const deleteBtns = widget.querySelectorAll('.delete-note-btn');

        addBtn.addEventListener('click', () => this.addNote(widgetId));
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addNote(widgetId);
            }
        });

        deleteBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const noteId = parseInt(e.target.dataset.noteId);
                this.deleteNote(widgetId, noteId);
            });
        });
    }

    saveNotes(widgetId) {
        const notes = this.notes.get(widgetId) || [];
        StorageManager.prototype.saveNotes(widgetId, notes);
    }

    remove(widgetId) {
        this.notes.delete(widgetId);
    }
}