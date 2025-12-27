

let allData = [];

document.addEventListener('DOMContentLoaded', async function() {
    if (window.location.pathname.includes('data.html')) {
        await initializeDataPage();
    }
});


async function initializeDataPage() {

    await loadData();
  
    initViewToggle();
    initSearchAndFilter();
    initPagination();
    initCards();
   
    updateItemCount();
}


async function loadData() {
    showDataLoading();
    
    try {

        const [programs, volunteers, donations, recipients] = await Promise.all([
            loadProgramsForDisplay(),
            loadVolunteersForDisplay(),
            loadDonationsForDisplay(),
            loadRecipientsForDisplay()
        ]);
        
  
        allData = [
            ...programs.map(p => ({ ...p, type: 'program' })),
            ...volunteers.map(v => ({ ...v, type: 'volunteer' })),
            ...donations.map(d => ({ ...d, type: 'donation' })),
            ...recipients.map(r => ({ ...r, type: 'recipient' }))
        ];
        

        displayData(allData);
        
        hideDataLoading();
        
    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        showNotification('Ошибка загрузки данных', 'error');
        hideDataLoading();
    }
}

async function loadProgramsForDisplay() {
    try {
        const snapshot = await firebase.firestore()
            .collection('programs')
            .orderBy('createdAt', 'desc')
            .limit(20)
            .get();
        
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.name,
                description: data.description,
                status: data.status,
                budget: data.budget,
                category: data.category,
                startDate: data.startDate,
                type: 'program'
            };
        });
    } catch (error) {
        console.error('Ошибка загрузки программ:', error);
        return [];
    }
}

async function loadVolunteersForDisplay() {
    try {
        const snapshot = await firebase.firestore()
            .collection('volunteers')
            .orderBy('registeredAt', 'desc')
            .limit(20)
            .get();
        
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: `${data.firstName} ${data.lastName}`,
                description: data.skills?.join(', ') || 'Волонтер',
                status: data.status,
                direction: data.direction,
                rating: data.rating,
                type: 'volunteer'
            };
        });
    } catch (error) {
        console.error('Ошибка загрузки волонтеров:', error);
        return [];
    }
}
async function loadDonationsForDisplay() {
    try {
        const snapshot = await firebase.firestore()
            .collection('donations')
            .orderBy('date', 'desc')
            .limit(20)
            .get();
    
        const programsSnapshot = await firebase.firestore()
            .collection('programs')
            .get();
        
        const programsMap = {};
        programsSnapshot.forEach(doc => {
            programsMap[doc.id] = doc.data().name;
        });
        
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.donorName,
                description: `Пожертвование на программу "${programsMap[data.programId] || data.programId}"`,
                status: data.status,
                amount: data.amount,
                program: programsMap[data.programId] || data.programId,
                date: data.date?.toDate() || new Date(),
                type: 'donation'
            };
        });
    } catch (error) {
        console.error('Ошибка загрузки пожертвований:', error);
        return [];
    }
}


async function loadRecipientsForDisplay() {
    try {
        const snapshot = await firebase.firestore()
            .collection('recipients')
            .orderBy('receivedDate', 'desc')
            .limit(20)
            .get();
        
       
        const programsSnapshot = await firebase.firestore()
            .collection('programs')
            .get();
        
        const programsMap = {};
        programsSnapshot.forEach(doc => {
            programsMap[doc.id] = doc.data().name;
        });
        
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.name,
                description: data.helpProvided,
                status: data.status,
                category: data.category,
                program: programsMap[data.programId] || data.programId,
                receivedDate: data.receivedDate?.toDate() || new Date(),
                type: 'recipient'
            };
        });
    } catch (error) {
        console.error('Ошибка загрузки получателей:', error);
        return [];
    }
}

function displayData(data) {
    displayCards(data);
    displayTable(data);
}

function displayCards(data) {
    const cardsGrid = document.querySelector('.cards-grid');
    if (!cardsGrid) return;
    
    cardsGrid.innerHTML = '';
    
    data.forEach(item => {
        const card = createCard(item);
        cardsGrid.appendChild(card);
    });
}

function createCard(item) {
    const card = document.createElement('div');
    card.className = `card ${item.type}-card`;
    card.setAttribute('data-category', item.type);
    card.setAttribute('data-status', item.status);
    card.setAttribute('data-id', item.id);
    
    let cardContent = '';
    
    switch (item.type) {
        case 'program':
            cardContent = `
                <div class="card-header">
                    <span class="card-category">Программа помощи</span>
                    <span class="card-status ${item.status}">${getStatusText(item.status)}</span>
                </div>
                <div class="card-body">
                    <h3 class="card-title">${item.name}</h3>
                    <p class="card-description">${item.description}</p>
                    <div class="card-stats">
                        <div class="card-stat">
                            <span class="stat-label">Бюджет:</span>
                            <span class="stat-value">${formatCurrency(item.budget)}</span>
                        </div>
                        <div class="card-stat">
                            <span class="stat-label">Категория:</span>
                            <span class="stat-value">${getCategoryText(item.category)}</span>
                        </div>
                    </div>
                </div>
                <div class="card-footer">
                    <div class="card-date">Начало: ${formatDate(item.startDate)}</div>
                    <button class="card-link view-details" data-id="${item.id}" data-type="${item.type}">
                        Подробнее →
                    </button>
                </div>
            `;
            break;
            
        case 'volunteer':
            cardContent = `
                <div class="card-header">
                    <span class="card-category">Волонтер</span>
                    <span class="card-status ${item.status}">${getStatusText(item.status)}</span>
                </div>
                <div class="card-body">
                    <h3 class="card-title">${item.name}</h3>
                    <p class="card-description">${item.description}</p>
                    <div class="card-stats">
                        <div class="card-stat">
                            <span class="stat-label">Направление:</span>
                            <span class="stat-value">${getDirectionText(item.direction)}</span>
                        </div>
                        ${item.rating ? `
                        <div class="card-stat">
                            <span class="stat-label">Рейтинг:</span>
                            <span class="stat-value">${item.rating} ⭐</span>
                        </div>` : ''}
                    </div>
                </div>
                <div class="card-footer">
                    <div class="card-contact">
                        <span class="contact-label">Направление:</span>
                        <span class="contact-value">${item.direction}</span>
                    </div>
                </div>
            `;
            break;
            
        case 'donation':
            cardContent = `
                <div class="card-header">
                    <span class="card-category">Пожертвование</span>
                    <span class="card-status ${item.status}">${getStatusText(item.status)}</span>
                </div>
                <div class="card-body">
                    <h3 class="card-title">${item.name}</h3>
                    <p class="card-description">${item.description}</p>
                    <div class="card-stats">
                        <div class="card-stat">
                            <span class="stat-label">Сумма:</span>
                            <span class="stat-value">${formatCurrency(item.amount)}</span>
                        </div>
                        <div class="card-stat">
                            <span class="stat-label">Программа:</span>
                            <span class="stat-value">${item.program}</span>
                        </div>
                    </div>
                </div>
                <div class="card-footer">
                    <div class="card-date">Дата: ${formatDate(item.date)}</div>
                </div>
            `;
            break;
            
        case 'recipient':
            cardContent = `
                <div class="card-header">
                    <span class="card-category">Получивший помощь</span>
                    <span class="card-status ${item.status}">${getStatusText(item.status)}</span>
                </div>
                <div class="card-body">
                    <h3 class="card-title">${item.name}</h3>
                    <p class="card-description">${item.description}</p>
                    <div class="card-stats">
                        <div class="card-stat">
                            <span class="stat-label">Категория:</span>
                            <span class="stat-value">${getCategoryText(item.category)}</span>
                        </div>
                        <div class="card-stat">
                            <span class="stat-label">Программа:</span>
                            <span class="stat-value">${item.program}</span>
                        </div>
                    </div>
                </div>
                <div class="card-footer">
                    <div class="card-date">Получено: ${formatDate(item.receivedDate)}</div>
                </div>
            `;
            break;
    }
    
    card.innerHTML = cardContent;
    
    const detailsButton = card.querySelector('.view-details');
    if (detailsButton) {
        detailsButton.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            const type = this.getAttribute('data-type');
            showItemDetails(id, type);
        });
    }
    
    return card;
}

async function showItemDetails(id, type) {
    try {
        let item;
        
        switch (type) {
            case 'program':
                const programDoc = await firebase.firestore().collection('programs').doc(id).get();
                item = { id: programDoc.id, ...programDoc.data(), type: 'program' };
                break;
                
            case 'volunteer':
                const volunteerDoc = await firebase.firestore().collection('volunteers').doc(id).get();
                item = { id: volunteerDoc.id, ...volunteerDoc.data(), type: 'volunteer' };
                break;
                
            case 'donation':
                const donationDoc = await firebase.firestore().collection('donations').doc(id).get();
                item = { id: donationDoc.id, ...donationDoc.data(), type: 'donation' };
                break;
                
            case 'recipient':
                const recipientDoc = await firebase.firestore().collection('recipients').doc(id).get();
                item = { id: recipientDoc.id, ...recipientDoc.data(), type: 'recipient' };
                break;
        }
        
        openDetailsModal(item);
        
    } catch (error) {
        console.error('Ошибка загрузки деталей:', error);
        showNotification('Ошибка загрузки деталей', 'error');
    }
}

function openDetailsModal(item) {
    const modalHTML = `
        <div class="modal-overlay" id="detailsModalOverlay">
            <div class="modal">
                <div class="modal-header">
                    <h3 class="modal-title">Детальная информация</h3>
                    <button class="modal-close" id="detailsModalClose">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="details-content" id="detailsContent">
                        ${getDetailsContent(item)}
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" id="detailsModalCloseBtn">Закрыть</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    const modalOverlay = document.getElementById('detailsModalOverlay');
    const closeBtn1 = document.getElementById('detailsModalClose');
    const closeBtn2 = document.getElementById('detailsModalCloseBtn');
    
    const closeModal = () => {
        modalOverlay.classList.add('hidden');
        setTimeout(() => modalOverlay.remove(), 300);
    };
    
    closeBtn1.addEventListener('click', closeModal);
    closeBtn2.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    
    modalOverlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function getDetailsContent(item) {
    let content = '';
    
    switch (item.type) {
        case 'program':
            content = `
                <div class="details-section">
                    <h4>${item.name}</h4>
                    <p class="details-description">${item.description}</p>
                </div>
                <div class="details-grid">
                    <div class="details-item">
                        <span class="details-label">Бюджет:</span>
                        <span class="details-value">${formatCurrency(item.budget)}</span>
                    </div>
                    <div class="details-item">
                        <span class="details-label">Статус:</span>
                        <span class="details-value status-badge ${item.status}">${getStatusText(item.status)}</span>
                    </div>
                    <div class="details-item">
                        <span class="details-label">Категория:</span>
                        <span class="details-value">${getCategoryText(item.category)}</span>
                    </div>
                    <div class="details-item">
                        <span class="details-label">Дата начала:</span>
                        <span class="details-value">${formatDate(item.startDate)}</span>
                    </div>
                    ${item.endDate ? `
                    <div class="details-item">
                        <span class="details-label">Дата окончания:</span>
                        <span class="details-value">${formatDate(item.endDate)}</span>
                    </div>` : ''}
                    ${item.volunteersCount ? `
                    <div class="details-item">
                        <span class="details-label">Волонтеров:</span>
                        <span class="details-value">${item.volunteersCount}</span>
                    </div>` : ''}
                    ${item.helpedCount ? `
                    <div class="details-item">
                        <span class="details-label">Помогли:</span>
                        <span class="details-value">${item.helpedCount} человек</span>
                    </div>` : ''}
                </div>
            `;
            break;
            
        case 'volunteer':
            content = `
                <div class="details-section">
                    <h4>${item.firstName} ${item.lastName}</h4>
                    <p class="details-email">${item.email}</p>
                </div>
                <div class="details-grid">
                    <div class="details-item">
                        <span class="details-label">Телефон:</span>
                        <span class="details-value">${item.phone || 'Не указан'}</span>
                    </div>
                    <div class="details-item">
                        <span class="details-label">Статус:</span>
                        <span class="details-value status-badge ${item.status}">${getStatusText(item.status)}</span>
                    </div>
                    <div class="details-item">
                        <span class="details-label">Направление:</span>
                        <span class="details-value">${getDirectionText(item.direction)}</span>
                    </div>
                    ${item.birthDate ? `
                    <div class="details-item">
                        <span class="details-label">Дата рождения:</span>
                        <span class="details-value">${formatDate(item.birthDate)}</span>
                    </div>` : ''}
                    ${item.registeredAt ? `
                    <div class="details-item">
                        <span class="details-label">С нами с:</span>
                        <span class="details-value">${formatDate(item.registeredAt.toDate())}</span>
                    </div>` : ''}
                    ${item.hoursVolunteered ? `
                    <div class="details-item">
                        <span class="details-label">Часов волонтерства:</span>
                        <span class="details-value">${item.hoursVolunteered}</span>
                    </div>` : ''}
                    ${item.rating ? `
                    <div class="details-item">
                        <span class="details-label">Рейтинг:</span>
                        <span class="details-value">${item.rating} ⭐</span>
                    </div>` : ''}
                </div>
                ${item.skills?.length ? `
                <div class="details-section">
                    <h5>Навыки:</h5>
                    <div class="skills-list">
                        ${item.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                    </div>
                </div>` : ''}
                ${item.notes ? `
                <div class="details-section">
                    <h5>Примечания:</h5>
                    <p>${item.notes}</p>
                </div>` : ''}
            `;
            break;
    }
    
    return content;
}

function formatCurrency(amount) {
    if (!amount) return '₽0';
    return `₽${amount.toLocaleString('ru-RU')}`;
}

function getCategoryText(category) {
    const categories = {
        'children': 'Дети',
        'elderly': 'Пожилые люди',
        'families': 'Семьи',
        'emergency': 'Экстренная помощь',
        'medical': 'Медицинская помощь',
        'multichild_family': 'Многодетная семья',
        'single_parent': 'Одинокий родитель',
        'disabled': 'Человек с инвалидностью',
        'child': 'Ребенок'
    };
    
    return categories[category] || category;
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