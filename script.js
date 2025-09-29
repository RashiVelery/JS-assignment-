let contacts = [];
let editingContactId = null;

// Initialize app
function init() {
    loadContacts();
    setupEventListeners();
}

// Event listeners
function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    document.getElementById('contactForm').addEventListener('submit', handleSubmit);
}

// Load contacts from memory
function loadContacts() {
    renderContacts(contacts);
}

// Render contacts
function renderContacts(contactsToRender) {
    const container = document.getElementById('contactsContainer');

    if (contactsToRender.length === 0) {
        container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon"></div>
                        <div class="empty-state-text">No contacts found</div>
                        <p>Add your first contact to get started!</p>
                    </div>
                `;
        return;
    }

    const contactsHTML = contactsToRender.map(contact => `
                <div class="contact-card">
                    <div class="contact-name">${escapeHtml(contact.name)}</div>
                    <div class="contact-phone"> ${escapeHtml(contact.phone)}</div>
                    ${contact.email ? `<div class="contact-email"> ${escapeHtml(contact.email)}</div>` : ''}
                    <div class="contact-actions">
                        <button class="btn-primary" onclick="openEditModal(${contact.id})">Edit</button>
                        <button class="btn-danger" onclick="deleteContact(${contact.id})">Delete</button>
                    </div>
                </div>
            `).join('');

    container.innerHTML = `<div class="contacts-grid">${contactsHTML}</div>`;
}

// Search functionality
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase().trim();

    if (searchTerm === '') {
        renderContacts(contacts);
        return;
    }

    const filtered = contacts.filter(contact =>
        contact.name.toLowerCase().includes(searchTerm) ||
        contact.phone.includes(searchTerm)
    );

    renderContacts(filtered);
}

// Open add modal
function openAddModal() {
    editingContactId = null;
    document.getElementById('modalTitle').textContent = 'Add New Contact';
    document.getElementById('contactForm').reset();
    document.getElementById('contactModal').classList.add('active');
}

// Open edit modal
function openEditModal(id) {
    const contact = contacts.find(c => c.id === id);
    if (!contact) return;

    editingContactId = id;
    document.getElementById('modalTitle').textContent = 'Edit Contact';
    document.getElementById('contactName').value = contact.name;
    document.getElementById('contactPhone').value = contact.phone;
    document.getElementById('contactEmail').value = contact.email || '';
    document.getElementById('contactModal').classList.add('active');
}

// Close modal
function closeModal() {
    document.getElementById('contactModal').classList.remove('active');
    document.getElementById('contactForm').reset();
    editingContactId = null;
}

// Handle form submit
function handleSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const email = document.getElementById('contactEmail').value.trim();

    if (!name || !phone) {
        showMessage('Please fill in all required fields', 'error');
        return;
    }

    if (editingContactId !== null) {
        updateContact(editingContactId, { name, phone, email });
    } else {
        addContact({ name, phone, email });
    }
}

// Add contact
function addContact(contactData) {
    const newContact = {
        id: Date.now(),
        name: contactData.name,
        phone: contactData.phone,
        email: contactData.email
    };

    contacts.push(newContact);
    renderContacts(contacts);
    closeModal();
    showMessage('Contact added successfully!', 'success');
}

// Update contact
function updateContact(id, contactData) {
    const index = contacts.findIndex(c => c.id === id);
    if (index !== -1) {
        contacts[index] = {
            ...contacts[index],
            name: contactData.name,
            phone: contactData.phone,
            email: contactData.email
        };
        renderContacts(contacts);
        closeModal();
        showMessage('Contact updated successfully!', 'success');
    }
}

// Delete contact
function deleteContact(id) {
    if (confirm('Are you sure you want to delete this contact?')) {
        contacts = contacts.filter(c => c.id !== id);
        renderContacts(contacts);
        showMessage('Contact deleted successfully!', 'success');
    }
}

// Clear all contacts
function clearAllContacts() {
    if (contacts.length === 0) {
        showMessage('No contacts to clear', 'error');
        return;
    }

    if (confirm('Are you sure you want to delete all contacts? This action cannot be undone.')) {
        contacts = [];
        renderContacts(contacts);
        showMessage('All contacts cleared!', 'success');
    }
}

// Load sample data using Fetch API
async function loadSampleData() {
    const container = document.getElementById('contactsContainer');
    container.innerHTML = `
                <div class="loading">
                    <div class="spinner"></div>
                    <p>Loading sample contacts...</p>
                </div>
            `;

    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const users = await response.json();

        const sampleContacts = users.slice(0, 6).map(user => ({
            id: Date.now() + user.id,
            name: user.name,
            phone: user.phone.split(' ')[0],
            email: user.email
        }));

        contacts = [...contacts, ...sampleContacts];
        renderContacts(contacts);
        showMessage('Sample contacts loaded successfully!', 'success');
    } catch (error) {
        console.error('Error loading sample data:', error);
        showMessage(`Failed to load sample data: ${error.message}`, 'error');
        renderContacts(contacts);
    }
}

// Show message
function showMessage(message, type) {
    const container = document.getElementById('messageContainer');
    const messageClass = type === 'error' ? 'error-message' : 'success-message';

    container.innerHTML = `<div class="${messageClass}">${escapeHtml(message)}</div>`;

    setTimeout(() => {
        container.innerHTML = '';
    }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Initialize app on load
init();