
document.addEventListener('DOMContentLoaded', async function() {
    if (window.location.pathname.includes('dashboard.html')) {
        await initializeDashboard();
    }
});

async function initializeDashboard() {
  
    const user = await window.auth?.requireAuth();
    if (!user) return;
    

    const hasPermission = await window.auth?.checkPermission('admin') || 
                         await window.auth?.checkPermission('manager');
    
    if (!hasPermission) {
        showNotification('У вас нет прав доступа к панели управления', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return;
    }
  
    initDashboardTabs();
    initDataTables();
    initCRUDActions();
    initNotifications();
    initSearchAndFilter();
    
    
    await loadAllData();
    
  
    updateUserInfo(user);
}


function initDashboardTabs() {
    const tabs = document.querySelectorAll('.dashboard-tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
           
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
         
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}Tab`) {
                    content.classList.add('active');
                }
            });
        });
    });
}

function initDataTables() {
    const tables = document.querySelectorAll('.data-table');
    tables.forEach(table => {
        const headers = table.querySelectorAll('th');
        headers.forEach((header, index) => {
            if (!header.textContent.includes('Действия')) {
                header.style.cursor = 'pointer';
                header.addEventListener('click', () => {
                    sortTable(table, index);
                });
            }
        });
    });
}

function initCRUDActions() {

    document.querySelectorAll('[id$="Btn"]').forEach(button => {
        button.addEventListener('click', function() {
            const buttonId = this.id;
            const entityType = buttonId.replace('add', '').replace('Btn', '').toLowerCase();
            openCRUDModal('create', entityType);
        });
    });
}

function initNotifications() {

}

function initSearchAndFilter() {

    const searchInputs = document.querySelectorAll('.table-search');
    searchInputs.forEach(input => {
        input.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const table = this.closest('.tab-content')?.querySelector('.data-table');
            if (table) filterTable(table, searchTerm);
        });
    });
}

async function loadAllData() {
    showLoading();
    
    try {
 
        const [programs, volunteers, donations, recipients] = await Promise.all([
            loadPrograms(),
            loadVolunteers(),
            loadDonations(),
            loadRecipients()
        ]);
     
        populateTable('programsTableBody', programs, 'program');
        populateTable('volunteersTableBody', volunteers, 'volunteer');
        populateTable('donationsTableBody', donations, 'donation');
        populateTable('recipientsTableBody', recipients, 'recipient');
        
        hideLoading();
        initActionButtons();
        
    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        showNotification('Ошибка загрузки данных', 'error');
        hideLoading();
    }
}

async function loadPrograms() {
    try {
        const snapshot = await firebase.firestore()
            .collection('programs')
            .orderBy('createdAt', 'desc')
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Ошибка загрузки программ:', error);
        return [];
    }
}

async function loadVolunteers() {
    try {
        const snapshot = await firebase.firestore()
            .collection('volunteers')
            .orderBy('registeredAt', 'desc')
            .limit(50)
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Ошибка загрузки волонтеров:', error);
        return [];
    }
}

async function loadDonations() {
    try {
        const snapshot = await firebase.firestore()
            .collection('donations')
            .orderBy('date', 'desc')
            .limit(50)
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Ошибка загрузки пожертвований:', error);
        return [];
    }
}


async function loadRecipients() {
    try {
        const snapshot = await firebase.firestore()
            .collection('recipients')
            .orderBy('receivedDate', 'desc')
            .limit(50)
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Ошибка загрузки получателей:', error);
        return [];
    }
}

function populateTable(tableId, data, entityType) {
    const tableBody = document.getElementById(tableId);
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    data.forEach(item => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', item.id);
        
        switch (entityType) {
            case 'program':
                row.innerHTML = `
                    <td>${item.id}</td>
                    <td><strong>${item.name || ''}</strong></td>
                    <td>${item.description || ''}</td>
                    <td>${formatCurrency(item.budget || 0)}</td>
                    <td><span class="status-badge ${item.status || 'active'}">${getStatusText(item.status)}</span></td>
                    <td>${formatDate(item.createdAt)}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon edit-btn" data-id="${item.id}" data-type="program" title="Редактировать">
                                <span class="icon">✏️</span>
                            </button>
                            <button class="btn-icon delete-btn" data-id="${item.id}" data-type="program" title="Удалить">
                                <span class="icon">🗑️</span>
                            </button>
                        </div>
                    </td>
                `;
                break;
                
            case 'volunteer':
                row.innerHTML = `
                    <td>${item.id}</td>
                    <td><strong>${item.firstName || ''} ${item.lastName || ''}</strong></td>
                    <td>${item.email || ''}</td>
                    <td>${item.phone || ''}</td>
                    <td>${getDirectionText(item.direction)}</td>
                    <td><span class="status-badge ${item.status || 'active'}">${getStatusText(item.status)}</span></td>
                    <td>${formatDate(item.registeredAt)}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon edit-btn" data-id="${item.id}" data-type="volunteer" title="Редактировать">
                                <span class="icon">✏️</span>
                            </button>
                            <button class="btn-icon delete-btn" data-id="${item.id}" data-type="volunteer" title="Удалить">
                                <span class="icon">🗑️</span>
                            </button>
                        </div>
                    </td>
                `;
                break;
                
            case 'donation':
                row.innerHTML = `
                    <td>${item.id}</td>
                    <td><strong>${item.donorName || ''}</strong></td>
                    <td>${formatCurrency(item.amount || 0)}</td>
                    <td>${item.programId || ''}</td>
                    <td>${getDonationTypeText(item.type)}</td>
                    <td>${formatDate(item.date)}</td>
                    <td><span class="status-badge ${item.status || 'completed'}">${getStatusText(item.status)}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon edit-btn" data-id="${item.id}" data-type="donation" title="Редактировать">
                                <span class="icon">✏️</span>
                            </button>
                            <button class="btn-icon delete-btn" data-id="${item.id}" data-type="donation" title="Удалить">
                                <span class="icon">🗑️</span>
                            </button>
                        </div>
                    </td>
                `;
                break;
                
            case 'recipient':
                row.innerHTML = `
                    <td>${item.id}</td>
                    <td><strong>${item.name || ''}</strong></td>
                    <td>${getCategoryText(item.category)}</td>
                    <td>${item.programId || ''}</td>
                    <td>${item.helpProvided || ''}</td>
                    <td>${formatDate(item.receivedDate)}</td>
                    <td><span class="status-badge ${item.status || 'completed'}">${getStatusText(item.status)}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon edit-btn" data-id="${item.id}" data-type="recipient" title="Редактировать">
                                <span class="icon">✏️</span>
                            </button>
                            <button class="btn-icon delete-btn" data-id="${item.id}" data-type="recipient" title="Удалить">
                                <span class="icon">🗑️</span>
                            </button>
                        </div>
                    </td>
                `;
                break;
        }
        
        tableBody.appendChild(row);
    });
}


function initActionButtons() {
 
    document.querySelectorAll('.edit-btn').forEach(button => {
        button.addEventListener('click', async function() {
            const id = this.getAttribute('data-id');
            const type = this.getAttribute('data-type');
            try {
                const data = await loadEntityData(type, id);
                openCRUDModal('edit', type, id, data);
            } catch (error) {
                console.error('Ошибка загрузки данных:', error);
                showNotification('Ошибка загрузки данных', 'error');
            }
        });
    });
    

    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            const type = this.getAttribute('data-type');
            const name = this.closest('tr').querySelector('td:nth-child(2)')?.textContent || 'эту запись';
            
            openDeleteConfirm(type, id, name);
        });
    });
}


async function loadEntityData(entityType, id) {
    const collectionName = getCollectionName(entityType);
    
    try {
        const doc = await firebase.firestore()
            .collection(collectionName)
            .doc(id)
            .get();
        
        if (doc.exists) {
            return { id: doc.id, ...doc.data() };
        } else {
            throw new Error('Документ не найден');
        }
    } catch (error) {
        console.error('Ошибка загрузки сущности:', error);
        throw error;
    }
}


async function openCRUDModal(action, entityType, id = null, data = null) {
    const modalOverlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const modalForm = document.getElementById('modalForm');
    const modalSubmit = document.getElementById('modalSubmit');
    
    if (!modalOverlay || !modalTitle || !modalForm || !modalSubmit) {
        console.error('Модальные элементы не найдены');
        return;
    }

    const actionTitles = {
        'create': 'Добавить',
        'edit': 'Редактировать'
    };
    
    const entityTitles = {
        'program': 'программу помощи',
        'volunteer': 'волонтера',
        'donation': 'пожертвование',
        'recipient': 'получателя помощи'
    };
    
    modalTitle.textContent = `${actionTitles[action]} ${entityTitles[entityType]}`;
  
    try {
        modalForm.innerHTML = await getFormHTML(entityType, data);
    } catch (error) {
        console.error('Ошибка загрузки формы:', error);
        modalForm.innerHTML = '<p class="error">Ошибка загрузки формы</p>';
    }

    modalSubmit.textContent = action === 'edit' ? 'Сохранить изменения' : 'Добавить';
    modalSubmit.onclick = function() {
        submitCRUDForm(action, entityType, id, modalForm);
    };
    
 
    openModal(modalOverlay);
}


async function getFormHTML(entityType, data = null) {
    let html = '';
    
    switch (entityType) {
        case 'program':
            html = `
                <div class="form-group">
                    <label for="programName" class="form-label">Название программы *</label>
                    <input type="text" id="programName" class="form-input" required 
                           value="${data?.name || ''}" placeholder="Введите название программы">
                </div>
                <div class="form-group">
                    <label for="programDescription" class="form-label">Описание *</label>
                    <textarea id="programDescription" class="form-input" rows="4" required 
                              placeholder="Опишите программу помощи">${data?.description || ''}</textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="programBudget" class="form-label">Бюджет (руб.) *</label>
                        <input type="number" id="programBudget" class="form-input" required 
                               value="${data?.budget || ''}" placeholder="2500000" min="0">
                    </div>
                    <div class="form-group">
                        <label for="programStatus" class="form-label">Статус *</label>
                        <select id="programStatus" class="form-input" required>
                            <option value="active" ${data?.status === 'active' ? 'selected' : ''}>Активная</option>
                            <option value="planned" ${data?.status === 'planned' ? 'selected' : ''}>Запланированная</option>
                            <option value="completed" ${data?.status === 'completed' ? 'selected' : ''}>Завершенная</option>
                            <option value="paused" ${data?.status === 'paused' ? 'selected' : ''}>Приостановленная</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="programCategory" class="form-label">Категория *</label>
                    <select id="programCategory" class="form-input" required>
                        <option value="children" ${data?.category === 'children' ? 'selected' : ''}>Дети</option>
                        <option value="elderly" ${data?.category === 'elderly' ? 'selected' : ''}>Пожилые люди</option>
                        <option value="families" ${data?.category === 'families' ? 'selected' : ''}>Семьи</option>
                        <option value="emergency" ${data?.category === 'emergency' ? 'selected' : ''}>Экстренная помощь</option>
                        <option value="medical" ${data?.category === 'medical' ? 'selected' : ''}>Медицинская помощь</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="programStartDate" class="form-label">Дата начала</label>
                        <input type="date" id="programStartDate" class="form-input" 
                               value="${data?.startDate || ''}">
                    </div>
                    <div class="form-group">
                        <label for="programEndDate" class="form-label">Дата окончания</label>
                        <input type="date" id="programEndDate" class="form-input" 
                               value="${data?.endDate || ''}">
                    </div>
                </div>
            `;
            break;
            
        case 'volunteer':
            html = `
                <div class="form-row">
                    <div class="form-group">
                        <label for="volunteerFirstName" class="form-label">Имя *</label>
                        <input type="text" id="volunteerFirstName" class="form-input" required 
                               value="${data?.firstName || ''}" placeholder="Иван">
                    </div>
                    <div class="form-group">
                        <label for="volunteerLastName" class="form-label">Фамилия *</label>
                        <input type="text" id="volunteerLastName" class="form-input" required 
                               value="${data?.lastName || ''}" placeholder="Иванов">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="volunteerEmail" class="form-label">Email *</label>
                        <input type="email" id="volunteerEmail" class="form-input" required 
                               value="${data?.email || ''}" placeholder="volunteer@example.com">
                    </div>
                    <div class="form-group">
                        <label for="volunteerPhone" class="form-label">Телефон *</label>
                        <input type="tel" id="volunteerPhone" class="form-input" required 
                               value="${data?.phone || ''}" placeholder="+7 (999) 123-45-67">
                    </div>
                </div>
                <div class="form-group">
                    <label for="volunteerBirthDate" class="form-label">Дата рождения</label>
                    <input type="date" id="volunteerBirthDate" class="form-input" 
                           value="${data?.birthDate || ''}">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="volunteerStatus" class="form-label">Статус *</label>
                        <select id="volunteerStatus" class="form-input" required>
                            <option value="active" ${data?.status === 'active' ? 'selected' : ''}>Активный</option>
                            <option value="inactive" ${data?.status === 'inactive' ? 'selected' : ''}>Неактивный</option>
                            <option value="on_leave" ${data?.status === 'on_leave' ? 'selected' : ''}>В отпуске</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="volunteerDirection" class="form-label">Направление работы *</label>
                        <select id="volunteerDirection" class="form-input" required>
                            <option value="children" ${data?.direction === 'children' ? 'selected' : ''}>Работа с детьми</option>
                            <option value="elderly" ${data?.direction === 'elderly' ? 'selected' : ''}>Работа с пожилыми</option>
                            <option value="logistics" ${data?.direction === 'logistics' ? 'selected' : ''}>Логистика</option>
                            <option value="fundraising" ${data?.direction === 'fundraising' ? 'selected' : ''}>Фандрайзинг</option>
                            <option value="administration" ${data?.direction === 'administration' ? 'selected' : ''}>Администрирование</option>
                            <option value="medical" ${data?.direction === 'medical' ? 'selected' : ''}>Медицинская помощь</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="volunteerSkills" class="form-label">Навыки и умения</label>
                    <textarea id="volunteerSkills" class="form-input" rows="3" 
                              placeholder="Опишите навыки волонтера (через запятую)">${data?.skills ? data.skills.join(', ') : ''}</textarea>
                </div>
                <div class="form-group">
                    <label for="volunteerNotes" class="form-label">Примечания</label>
                    <textarea id="volunteerNotes" class="form-input" rows="2" 
                              placeholder="Дополнительная информация">${data?.notes || ''}</textarea>
                </div>
            `;
            break;
            
        case 'donation':
            let programsOptions = '<option value="">Выберите программу</option>';
            try {
                const programs = await loadProgramsForSelect();
                programsOptions += programs.map(program => 
                    `<option value="${program.id}" ${data?.programId === program.id ? 'selected' : ''}>
                        ${program.name}
                    </option>`
                ).join('');
            } catch (error) {
                console.error('Ошибка загрузки программ:', error);
            }
            
            html = `
                <div class="form-group">
                    <label for="donationDonor" class="form-label">Жертвователь *</label>
                    <input type="text" id="donationDonor" class="form-input" required 
                           value="${data?.donorName || ''}" placeholder="Имя или название организации">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="donationAmount" class="form-label">Сумма (руб.) *</label>
                        <input type="number" id="donationAmount" class="form-input" required 
                               value="${data?.amount || ''}" placeholder="50000" min="0">
                    </div>
                    <div class="form-group">
                        <label for="donationType" class="form-label">Тип пожертвования *</label>
                        <select id="donationType" class="form-input" required>
                            <option value="corporate" ${data?.type === 'corporate' ? 'selected' : ''}>Корпоративный</option>
                            <option value="individual" ${data?.type === 'individual' ? 'selected' : ''}>Частный</option>
                            <option value="recurring" ${data?.type === 'recurring' ? 'selected' : ''}>Регулярный</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="donationProgram" class="form-label">Программа *</label>
                    <select id="donationProgram" class="form-input" required>
                        ${programsOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label for="donationNotes" class="form-label">Примечания</label>
                    <textarea id="donationNotes" class="form-input" rows="2" 
                              placeholder="Дополнительная информация">${data?.notes || ''}</textarea>
                </div>
            `;
            break;
            
        case 'recipient':
            let recipientProgramsOptions = '<option value="">Выберите программу</option>';
            try {
                const recipientPrograms = await loadProgramsForSelect();
                recipientProgramsOptions += recipientPrograms.map(program => 
                    `<option value="${program.id}" ${data?.programId === program.id ? 'selected' : ''}>
                        ${program.name}
                    </option>`
                ).join('');
            } catch (error) {
                console.error('Ошибка загрузки программ:', error);
            }
            
            html = `
                <div class="form-group">
                    <label for="recipientName" class="form-label">ФИО или название семьи *</label>
                    <input type="text" id="recipientName" class="form-input" required 
                           value="${data?.name || ''}" placeholder="Иванов Иван Иванович или Семья Петровых">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="recipientCategory" class="form-label">Категория *</label>
                        <select id="recipientCategory" class="form-input" required>
                            <option value="multichild_family" ${data?.category === 'multichild_family' ? 'selected' : ''}>Многодетная семья</option>
                            <option value="single_parent" ${data?.category === 'single_parent' ? 'selected' : ''}>Одинокий родитель</option>
                            <option value="elderly" ${data?.category === 'elderly' ? 'selected' : ''}>Пожилой человек</option>
                            <option value="disabled" ${data?.category === 'disabled' ? 'selected' : ''}>Человек с инвалидностью</option>
                            <option value="child" ${data?.category === 'child' ? 'selected' : ''}>Ребенок</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="recipientAmount" class="form-label">Сумма помощи (руб.)</label>
                        <input type="number" id="recipientAmount" class="form-input" 
                               value="${data?.amount || ''}" placeholder="25000" min="0">
                    </div>
                </div>
                <div class="form-group">
                    <label for="recipientProgram" class="form-label">Программа помощи *</label>
                    <select id="recipientProgram" class="form-input" required>
                        ${recipientProgramsOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label for="recipientHelp" class="form-label">Оказанная помощь *</label>
                    <textarea id="recipientHelp" class="form-input" rows="3" required 
                              placeholder="Опишите оказанную помощь">${data?.helpProvided || ''}</textarea>
                </div>
                <div class="form-group">
                    <label for="recipientNeeds" class="form-label">Потребности</label>
                    <textarea id="recipientNeeds" class="form-input" rows="2" 
                              placeholder="Опишите потребности (через запятую)">${data?.needs ? data.needs.join(', ') : ''}</textarea>
                </div>
                <div class="form-group">
                    <label for="recipientNotes" class="form-label">Примечания</label>
                    <textarea id="recipientNotes" class="form-input" rows="2" 
                              placeholder="Дополнительная информация">${data?.notes || ''}</textarea>
                </div>
            `;
            break;
    }
    
    return html;
}

async function loadProgramsForSelect() {
    try {
        const snapshot = await firebase.firestore()
            .collection('programs')
            .where('status', 'in', ['active', 'planned'])
            .orderBy('name')
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            name: doc.data().name
        }));
    } catch (error) {
        console.error('Ошибка загрузки программ для выбора:', error);
        return [];
    }
}


async function submitCRUDForm(action, entityType, id, form) {

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    const submitButton = document.getElementById('modalSubmit');
    const originalText = submitButton.textContent;
    submitButton.innerHTML = '<span class="loading-spinner"></span> Сохранение...';
    submitButton.disabled = true;
    
    try {
        let result;
        
        if (action === 'edit' && id) {
          
            result = await updateEntity(entityType, id, data);
        } else {
         
            result = await createEntity(entityType, data);
        }
        
        showNotification(
            action === 'edit' 
                ? 'Данные успешно обновлены' 
                : 'Запись успешно добавлена',
            'success'
        );
        
      
        closeModal(document.getElementById('modalOverlay'));
        

        await loadAllData();
        
    } catch (error) {
        console.error('Ошибка сохранения:', error);
        showNotification('Ошибка сохранения данных', 'error');

        submitButton.textContent = originalText;
        submitButton.disabled = false;
    }
}

async function createEntity(entityType, data) {
    const collectionName = getCollectionName(entityType);
    
 
    const processedData = processEntityData(entityType, data);
    

    processedData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
    processedData.updatedAt = firebase.firestore.FieldValue.serverTimestamp();

    const docRef = await firebase.firestore()
        .collection(collectionName)
        .add(processedData);
    
    return { id: docRef.id, ...processedData };
}

async function updateEntity(entityType, id, data) {
    const collectionName = getCollectionName(entityType);
 
    const processedData = processEntityData(entityType, data);
   
    processedData.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
    

    await firebase.firestore()
        .collection(collectionName)
        .doc(id)
        .update(processedData);
    
    return { id, ...processedData };
}

async function deleteEntity(entityType, id, name) {
    const collectionName = getCollectionName(entityType);
    
    try {
        await firebase.firestore()
            .collection(collectionName)
            .doc(id)
            .delete();
        
        showNotification('Запись успешно удалена', 'success');
        await loadAllData();
        
    } catch (error) {
        console.error('Ошибка удаления:', error);
        showNotification('Ошибка удаления записи', 'error');
    }
}

function getCollectionName(entityType) {
    const collections = {
        'program': 'programs',
        'volunteer': 'volunteers',
        'donation': 'donations',
        'recipient': 'recipients'
    };
    
    return collections[entityType] || entityType + 's';
}

function processEntityData(entityType, data) {
    switch (entityType) {
        case 'program':
            return {
                name: data.programName,
                description: data.programDescription,
                budget: parseInt(data.programBudget) || 0,
                status: data.programStatus,
                category: data.programCategory,
                startDate: data.programStartDate || null,
                endDate: data.programEndDate || null
            };
            
        case 'volunteer':
            return {
                firstName: data.volunteerFirstName,
                lastName: data.volunteerLastName,
                email: data.volunteerEmail,
                phone: data.volunteerPhone,
                birthDate: data.volunteerBirthDate || null,
                status: data.volunteerStatus,
                direction: data.volunteerDirection,
                skills: data.volunteerSkills ? data.volunteerSkills.split(',').map(s => s.trim()) : [],
                notes: data.volunteerNotes || ''
            };
            
        case 'donation':
            return {
                donorName: data.donationDonor,
                amount: parseInt(data.donationAmount) || 0,
                currency: 'RUB',
                programId: data.donationProgram,
                type: data.donationType,
                status: 'completed',
                paymentMethod: 'bank_transfer',
                date: firebase.firestore.FieldValue.serverTimestamp(),
                notes: data.donationNotes || ''
            };
            
        case 'recipient':
            return {
                name: data.recipientName,
                category: data.recipientCategory,
                programId: data.recipientProgram,
                helpProvided: data.recipientHelp,
                amount: parseInt(data.recipientAmount) || 0,
                status: 'completed',
                receivedDate: firebase.firestore.FieldValue.serverTimestamp(),
                needs: data.recipientNeeds ? data.recipientNeeds.split(',').map(s => s.trim()) : [],
                notes: data.recipientNotes || ''
            };
            
        default:
            return data;
    }
}

function openDeleteConfirm(entityType, id, name) {
    const confirmModalOverlay = document.getElementById('confirmModalOverlay');
    const confirmMessage = document.getElementById('confirmMessage');
    const confirmDelete = document.getElementById('confirmDelete');
    
    if (!confirmModalOverlay || !confirmMessage || !confirmDelete) return;
    
 
    const entityNames = {
        'program': 'программу',
        'volunteer': 'волонтера',
        'donation': 'пожертвование',
        'recipient': 'получателя помощи'
    };
    
    confirmMessage.textContent = `Вы уверены, что хотите удалить ${entityNames[entityType] || 'запись'} "${name}"? Это действие нельзя отменить.`;
    
  
    confirmDelete.onclick = async function() {
        try {
            await deleteEntity(entityType, id, name);
            closeModal(confirmModalOverlay);
        } catch (error) {
            console.error('Ошибка удаления:', error);
        }
    };
    
    openModal(confirmModalOverlay);
}

function sortTable(table, columnIndex) {
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    const isAscending = table.getAttribute('data-sort-dir') !== 'asc';
    
    rows.sort((a, b) => {
        const aText = a.children[columnIndex].textContent.trim();
        const bText = b.children[columnIndex].textContent.trim();
        
        const aNum = parseFloat(aText.replace(/[^\d.-]/g, ''));
        const bNum = parseFloat(bText.replace(/[^\d.-]/g, ''));
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
            return isAscending ? aNum - bNum : bNum - aNum;
        }
        
        return isAscending 
            ? aText.localeCompare(bText, 'ru', { sensitivity: 'base' })
            : bText.localeCompare(aText, 'ru', { sensitivity: 'base' });
    });
    
    tbody.innerHTML = '';
    rows.forEach(row => tbody.appendChild(row));
    
    table.setAttribute('data-sort-dir', isAscending ? 'asc' : 'desc');
    
    const headers = table.querySelectorAll('th');
    headers.forEach(header => {
        header.classList.remove('sorted-asc', 'sorted-desc');
    });
    
    headers[columnIndex].classList.add(isAscending ? 'sorted-asc' : 'sorted-desc');
}


function filterTable(table, searchTerm) {
    const rows = table.querySelectorAll('tbody tr');
    
    rows.forEach(row => {
        const rowText = row.textContent.toLowerCase();
        row.style.display = rowText.includes(searchTerm.toLowerCase()) ? '' : 'none';
    });
}


function showLoading() {
    let loadingOverlay = document.getElementById('loadingOverlay');
    
    if (!loadingOverlay) {
        loadingOverlay = document.createElement('div');
        loadingOverlay.id = 'loadingOverlay';
        loadingOverlay.className = 'loading-overlay';
        loadingOverlay.innerHTML = `
            <div class="loading-spinner"></div>
            <p class="loading-text">Загрузка данных...</p>
        `;
        document.body.appendChild(loadingOverlay);
    }
    
    loadingOverlay.style.display = 'flex';
}


function hideLoading() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
}

function updateUserInfo(user) {
    const userNameElement = document.querySelector('.user-name');
    if (userNameElement && user.displayName) {
        userNameElement.textContent = user.displayName;
    }
    
    const userAvatar = document.querySelector('.user-avatar');
    if (userAvatar) {
        userAvatar.textContent = user.displayName ? user.displayName.charAt(0).toUpperCase() : '👤';
    }
}

function openModal(modalOverlay) {
    if (modalOverlay) {
        modalOverlay.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalOverlay) {
    if (modalOverlay) {
        modalOverlay.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

function formatCurrency(amount) {
    if (!amount) return '₽0';
    return `₽${amount.toLocaleString('ru-RU')}`;
}

function formatDate(date) {
    if (!date) return '-';
    
    if (date.toDate) {
        date = date.toDate();
    }
    
    if (!(date instanceof Date)) {
        try {
            date = new Date(date);
        } catch (e) {
            return '-';
        }
    }
    
    if (isNaN(date.getTime())) return '-';
    
    return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function getStatusText(status) {
    const statusMap = {
        'active': 'Активен',
        'inactive': 'Неактивен',
        'completed': 'Завершен',
        'planned': 'Запланирован',
        'pending': 'В ожидании',
        'on_leave': 'В отпуске',
        'paused': 'Приостановлен'
    };
    
    return statusMap[status] || status;
}

function getDirectionText(direction) {
    const directions = {
        'children': 'Работа с детьми',
        'elderly': 'Работа с пожилыми',
        'logistics': 'Логистика',
        'fundraising': 'Фандрайзинг',
        'administration': 'Администрирование',
        'medical': 'Медицинская помощь'
    };
    
    return directions[direction] || direction;
}

function getCategoryText(category) {
    const categories = {
        'multichild_family': 'Многодетная семья',
        'single_parent': 'Одинокий родитель',
        'elderly': 'Пожилой человек',
        'disabled': 'Человек с инвалидностью',
        'child': 'Ребенок',
        'children': 'Дети',
        'families': 'Семьи',
        'emergency': 'Экстренная помощь',
        'medical': 'Медицинская помощь'
    };
    
    return categories[category] || category;
}

function getDonationTypeText(type) {
    const types = {
        'corporate': 'Корпоративный',
        'individual': 'Частный',
        'recurring': 'Регулярный'
    };
    
    return types[type] || type;
}


function showNotification(message, type = 'info') {

    if (window.app && window.app.showNotification) {
        window.app.showNotification(message, type);
    } else {
 
        alert(`${type.toUpperCase()}: ${message}`);
    }
}