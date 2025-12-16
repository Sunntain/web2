// Менеджер Drag & Drop
class DragManager {
    constructor(widgetManager) {
        this.widgetManager = widgetManager;
        this.draggedWidget = null;
        this.dragStartIndex = null;
    }

    init() {
        this.setupDropZone();
    }

    setupWidgetDrag(widget) {
        const dragHandle = widget.querySelector('.drag-handle');
        
        // Обработчики для drag handle
        dragHandle.addEventListener('mousedown', (e) => this.startDrag(e, widget));
        dragHandle.addEventListener('touchstart', (e) => this.startDrag(e, widget));
        
        // Обработчики для самого виджета
        widget.addEventListener('dragstart', (e) => this.handleDragStart(e, widget));
        widget.addEventListener('dragend', (e) => this.handleDragEnd(e, widget));
        widget.addEventListener('dragover', (e) => this.handleDragOver(e, widget));
        widget.addEventListener('dragenter', (e) => this.handleDragEnter(e, widget));
        widget.addEventListener('dragleave', (e) => this.handleDragLeave(e, widget));
        widget.addEventListener('drop', (e) => this.handleDrop(e, widget));
    }

    startDrag(e, widget) {
        e.preventDefault();
        this.draggedWidget = widget;
        this.dragStartIndex = Array.from(this.widgetManager.widgetsGrid.children).indexOf(widget);
        
        widget.classList.add('dragging');
        
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
        document.addEventListener('touchmove', this.handleTouchMove.bind(this));
        document.addEventListener('touchend', this.handleTouchEnd.bind(this));
    }

    handleMouseMove(e) {
        if (!this.draggedWidget) return;
        
        const widgets = Array.from(this.widgetManager.widgetsGrid.children);
        const draggedRect = this.draggedWidget.getBoundingClientRect();
        const draggedCenterY = draggedRect.top + draggedRect.height / 2;
        
        for (let widget of widgets) {
            if (widget === this.draggedWidget) continue;
            
            const rect = widget.getBoundingClientRect();
            const centerY = rect.top + rect.height / 2;
            
            if (e.clientY < centerY) {
                this.widgetManager.widgetsGrid.insertBefore(this.draggedWidget, widget);
                break;
            }
        }
    }

    handleMouseUp() {
        this.finishDrag();
    }

    handleTouchMove(e) {
        if (!this.draggedWidget) return;
        e.preventDefault();
        
        const touch = e.touches[0];
        const widgets = Array.from(this.widgetManager.widgetsGrid.children);
        
        for (let widget of widgets) {
            if (widget === this.draggedWidget) continue;
            
            const rect = widget.getBoundingClientRect();
            if (touch.clientY < rect.top + rect.height / 2) {
                this.widgetManager.widgetsGrid.insertBefore(this.draggedWidget, widget);
                break;
            }
        }
    }

    handleTouchEnd() {
        this.finishDrag();
    }

    finishDrag() {
        if (this.draggedWidget) {
            this.draggedWidget.classList.remove('dragging');
            
            const widgets = this.widgetManager.widgetsGrid.querySelectorAll('.widget');
            widgets.forEach(w => w.classList.remove('drop-zone'));
            
            this.widgetManager.saveWidgetsToStorage();
            
            this.draggedWidget = null;
            this.dragStartIndex = null;
        }
        
        document.removeEventListener('mousemove', this.handleMouseMove.bind(this));
        document.removeEventListener('mouseup', this.handleMouseUp.bind(this));
        document.removeEventListener('touchmove', this.handleTouchMove.bind(this));
        document.removeEventListener('touchend', this.handleTouchEnd.bind(this));
    }

    handleDragStart(e, widget) {
        this.draggedWidget = widget;
        this.dragStartIndex = Array.from(this.widgetManager.widgetsGrid.children).indexOf(widget);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', widget.innerHTML);
        
        setTimeout(() => widget.classList.add('dragging'), 0);
    }

    handleDragEnd(e, widget) {
        widget.classList.remove('dragging', 'drop-zone');
        this.draggedWidget = null;
        
        const widgets = this.widgetManager.widgetsGrid.querySelectorAll('.widget');
        widgets.forEach(w => w.classList.remove('drop-zone'));
        
        this.widgetManager.saveWidgetsToStorage();
    }

    handleDragOver(e, widget) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        return false;
    }

    handleDragEnter(e, widget) {
        if (widget !== this.draggedWidget) {
            widget.classList.add('drop-zone');
        }
    }

    handleDragLeave(e, widget) {
        if (!widget.contains(e.relatedTarget)) {
            widget.classList.remove('drop-zone');
        }
    }

    handleDrop(e, widget) {
        e.preventDefault();
        e.stopPropagation();
        
        if (widget !== this.draggedWidget) {
            const widgets = Array.from(this.widgetManager.widgetsGrid.children);
            const fromIndex = widgets.indexOf(this.draggedWidget);
            const toIndex = widgets.indexOf(widget);
            
            if (fromIndex < toIndex) {
                this.widgetManager.widgetsGrid.insertBefore(this.draggedWidget, widget.nextSibling);
            } else {
                this.widgetManager.widgetsGrid.insertBefore(this.draggedWidget, widget);
            }
            
            this.widgetManager.saveWidgetsToStorage();
        }
        
        widget.classList.remove('drop-zone');
        return false;
    }

    setupDropZone() {
        this.widgetManager.widgetsGrid.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        });

        this.widgetManager.widgetsGrid.addEventListener('drop', (e) => {
            e.preventDefault();
            if (this.draggedWidget) {
                this.widgetManager.widgetsGrid.appendChild(this.draggedWidget);
                this.widgetManager.saveWidgetsToStorage();
            }
        });
    }
}