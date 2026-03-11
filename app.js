const API = 'http://localhost:3000/notes'

let notes = []
let search = ''
let category = ''
let editId = null
let deleteId = null

const notesList = document.getElementById('notesList')
const loader = document.getElementById('loader')
const errorBox = document.getElementById('errorBox')
const errorText = document.getElementById('errorText')
const stats = document.getElementById('stats')
const searchInput = document.getElementById('searchInput')
const categoryFilter = document.getElementById('categoryFilter')
const noteForm = document.getElementById('noteForm')
const formTitle = document.getElementById('formTitle')
const noteId = document.getElementById('noteId')
const titleInput = document.getElementById('title')
const contentInput = document.getElementById('content')
const categoryInput = document.getElementById('category')
const imageInput = document.getElementById('image')
const submitBtn = document.getElementById('submitBtn')
const cancelBtn = document.getElementById('cancelBtn')
const deleteModal = document.getElementById('deleteModal')
const confirmDelete = document.getElementById('confirmDelete')
const cancelDelete = document.getElementById('cancelDelete')
const notifications = document.getElementById('notifications')

document.addEventListener('DOMContentLoaded', () => {
    loadNotes()
})

function notify(msg, type = 'info') {
    const el = document.createElement('div')
    el.className = `notification ${type}`
    el.textContent = msg
    notifications.appendChild(el)
    setTimeout(() => el.remove(), 3000)
}

async function loadNotes() {
    loader.style.display = 'block'
    errorBox.style.display = 'none'

    try {
        let url = API
        if (search || category) {
            const params = new URLSearchParams()
            if (search) params.append('q', search)
            if (category) params.append('category', category)
            url = `${API}?${params}`
        }

        const res = await fetch(url)
        if (!res.ok) throw new Error('Ошибка загрузки')
        
        notes = await res.json()
        if (!Array.isArray(notes)) notes = []
        
        renderNotes()
        stats.textContent = `Заметок: ${notes.length}`

    } catch (err) {
        errorText.textContent = err.message
        errorBox.style.display = 'block'
    } finally {
        loader.style.display = 'none'
    }
}

function renderNotes() {
    if (notes.length === 0) {
        notesList.innerHTML = '<div class="empty">📭 Нет заметок</div>'
        return
    }

    notesList.innerHTML = notes.map(n => `
        <div class="note">
            <div class="note-header">
                <span class="note-title">${escapeHtml(n.title || '')}</span>
                <span class="note-category">${escapeHtml(n.category || '')}</span>
            </div>
            <div class="note-content">${escapeHtml(n.content || '')}</div>
            ${n.image ? `<img src="${n.image}" class="note-image">` : ''}
            <div class="note-footer">
                <span>${n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ''}</span>
                <div class="note-actions">
                    <button class="icon-btn" onclick="editNote(${n.id})">✏️</button>
                    <button class="icon-btn" onclick="showDelete(${n.id})">🗑️</button>
                </div>
            </div>
        </div>
    `).join('')
}

function escapeHtml(text) {
    if (!text) return ''
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
}

searchInput.addEventListener('input', (e) => {
    search = e.target.value
    loadNotes()
})

categoryFilter.addEventListener('change', (e) => {
    category = e.target.value
    loadNotes()
})

noteForm.addEventListener('submit', async (e) => {
    e.preventDefault()
    
    if (!titleInput.value.trim() || !contentInput.value.trim()) {
        alert('Заполните заголовок и содержание')
        return
    }

    const noteData = {
        title: titleInput.value.trim(),
        content: contentInput.value.trim(),
        category: categoryInput.value,
        createdAt: new Date().toISOString()
    }

    try {
        const url = editId ? `${API}/${editId}` : API
        const method = editId ? 'PUT' : 'POST'
        
        await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(noteData)
        })
        
        notify(editId ? 'Обновлено' : 'Создано', 'success')
        resetForm()
        loadNotes()
        
    } catch (err) {
        notify(err.message, 'error')
    }
})

window.editNote = function(id) {
    const note = notes.find(n => n.id == id)
    if (!note) return
    
    editId = id
    formTitle.textContent = 'Редактировать'
    noteId.value = note.id
    titleInput.value = note.title
    contentInput.value = note.content
    categoryInput.value = note.category || 'Личное'
    submitBtn.textContent = 'Обновить'
    cancelBtn.style.display = 'inline-block'
}

function resetForm() {
    editId = null
    formTitle.textContent = 'Новая заметка'
    noteId.value = ''
    titleInput.value = ''
    contentInput.value = ''
    categoryInput.value = 'Личное'
    imageInput.value = ''
    submitBtn.textContent = 'Сохранить'
    cancelBtn.style.display = 'none'
}

cancelBtn.addEventListener('click', resetForm)

window.showDelete = function(id) {
    deleteId = id
    deleteModal.style.display = 'flex'
}

confirmDelete.addEventListener('click', async () => {
    if (!deleteId) return
    
    try {
        await fetch(`${API}/${deleteId}`, { method: 'DELETE' })
        notify('Удалено', 'success')
        loadNotes()
    } catch (err) {
        notify(err.message, 'error')
    } finally {
        deleteModal.style.display = 'none'
        deleteId = null
    }
})

cancelDelete.addEventListener('click', () => {
    deleteModal.style.display = 'none'
    deleteId = null
})

window.addEventListener('click', (e) => {
    if (e.target === deleteModal) {
        deleteModal.style.display = 'none'
        deleteId = null
    }
})