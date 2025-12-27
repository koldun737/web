

document.addEventListener('DOMContentLoaded', function() {
    initializeMobileMenu();
    initializeTabs();
    initializeModals();
    initializeUserMenu();
    initializeNotifications();
 
    const currentPage = getCurrentPage();
    
    if (currentPage === 'auth') {
        initializeAuthPage();
    } else if (currentPage === 'dashboard') {
        initializeDashboardPage();
    } else if (currentPage === 'data') {
        initializeDataPage();
    }
});

function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('auth.html')) return 'auth';
    if (path.includes('dashboard.html')) return 'dashboard';
    if (path.includes('data.html')) return 'data';
    return 'index';
}

function initializeMobileMenu() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            this.setAttribute('aria-expanded', !isExpanded);
            navMenu.classList.toggle('active');
  
            const spans = this.querySelectorAll('span');
            if (!isExpanded) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
        

        document.addEventListener('click', function(event) {
            if (!mobileMenuBtn.contains(event.target) && !navMenu.contains(event.target)) {
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
                navMenu.classList.remove('active');
                const spans = mobileMenuBtn.querySelectorAll('span');
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }
}

function initializeTabs() {
    const tabContainers = document.querySelectorAll('[data-tab]');
    
    tabContainers.forEach(container => {
        const tabs = container.querySelectorAll('[data-tab]');
        const tabContents = container.parentElement ? 
            container.parentElement.querySelectorAll('.tab-content') : 
            document.querySelectorAll('.tab-content');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', function() {
                const tabId = this.getAttribute('data-tab');
                
      
                tabs.forEach(t => t.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));
                
         
                this.classList.add('active');
                

                const targetContent = document.getElementById(`${tabId}Tab`);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
                
   
                if (tabId === 'cards' || tabId === 'table') {
                    updateDataView(tabId);
                }
            });
        });
    });
}


function initializeModals() {
    const modalOverlay = document.getElementById('modalOverlay');
    const confirmModalOverlay = document.getElementById('confirmModalOverlay');
    
    if (modalOverlay) {
        const modalClose = document.getElementById('modalClose');
        const modalCancel = document.getElementById('modalCancel');
        
        if (modalClose) {
            modalClose.addEventListener('click', () => closeModal(modalOverlay));
        }
        
        if (modalCancel) {
            modalCancel.addEventListener('click', () => closeModal(modalOverlay));
        }
        
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                closeModal(modalOverlay);
            }
        });
    }
    
    if (confirmModalOverlay) {
        const confirmModalClose = document.getElementById('confirmModalClose');
        const confirmCancel = document.getElementById('confirmCancel');
        
        if (confirmModalClose) {
            confirmModalClose.addEventListener('click', () => closeModal(confirmModalOverlay));
        }
        
        if (confirmCancel) {
            confirmCancel.addEventListener('click', () => closeModal(confirmModalOverlay));
        }
        
        confirmModalOverlay.addEventListener('click', (e) => {
            if (e.target === confirmModalOverlay) {
                closeModal(confirmModalOverlay);
            }
        });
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

function initializeUserMenu() {
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userDropdown = document.getElementById('userDropdown');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            userDropdown.classList.toggle('show');
        });
        
  
        document.addEventListener('click', function() {
            userDropdown.classList.remove('show');
        });
        
 
        userDropdown.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
     
            showNotification('Вы успешно вышли из системы', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        });
    }
}

function initializeNotifications() {
    const notifications = document.querySelectorAll('.notification');
    
    notifications.forEach(notification => {
        const closeBtn = notification.querySelector('.notification-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                notification.classList.add('hidden');
            });
        }

        if (!notification.classList.contains('persistent')) {
            setTimeout(() => {
                notification.classList.add('hidden');
            }, 5000);
        }
    });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type} fade-in`;
    notification.innerHTML = `
        <span class="notification-icon">${type === 'success' ? '✓' : '!'}</span>
        <span class="notification-text">${message}</span>
        <button class="notification-close" aria-label="Закрыть уведомление">&times;</button>
    `;
 
    document.body.appendChild(notification);
    

    const closeBtn = notification.querySelector('.notification-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            notification.classList.add('hidden');
            setTimeout(() => notification.remove(), 300);
        });
    }
    
 
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.add('hidden');
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function isMobile() {
    return window.innerWidth <= 768;
}

function initializeFormValidation(form, validationRules) {
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateForm(this, validationRules)) {
              
                showNotification('Форма успешно отправлена!', 'success');
                this.reset();
            }
        });
        
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this, validationRules[this.id]);
            });
        });
    }
}

function validateField(field, rule) {
    if (!rule) return true;
    
    const value = field.value.trim();
    const errorElement = document.getElementById(`${field.id}Error`);
    
    if (rule.required && !value) {
        showFieldError(field, errorElement, 'Это поле обязательно для заполнения');
        return false;
    }
    
    if (rule.email && !isValidEmail(value)) {
        showFieldError(field, errorElement, 'Введите корректный email адрес');
        return false;
    }
    
    if (rule.minLength && value.length < rule.minLength) {
        showFieldError(field, errorElement, `Минимальная длина: ${rule.minLength} символов`);
        return false;
    }
    
    if (rule.pattern && !rule.pattern.test(value)) {
        showFieldError(field, errorElement, rule.message || 'Неверный формат');
        return false;
    }
    
    hideFieldError(field, errorElement);
    return true;
}

function validateForm(form, rules) {
    let isValid = true;
    const inputs = form.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        if (!validateField(input, rules[input.id])) {
            isValid = false;
        }
    });
    
    return isValid;
}

function showFieldError(field, errorElement, message) {
    field.classList.add('error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

function hideFieldError(field, errorElement) {
    field.classList.remove('error');
    if (errorElement) {
        errorElement.style.display = 'none';
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}


function initializeAuthPage() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authTabs = document.querySelectorAll('.auth-tab');
    
 
    const loginValidationRules = {
        loginEmail: { required: true, email: true },
        loginPassword: { required: true, minLength: 6 }
    };
    
    const registerValidationRules = {
        registerFirstName: { required: true, minLength: 2 },
        registerLastName: { required: true, minLength: 2 },
        registerEmail: { required: true, email: true },
        registerPhone: { 
            required: true, 
            pattern: /^(\+7|8)[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/,
            message: 'Введите корректный номер телефона'
        },
        registerPassword: { required: true, minLength: 8 },
        registerConfirmPassword: { required: true }
    };
    
 
    if (loginForm) {
        initializeFormValidation(loginForm, loginValidationRules);
    }
    
    if (registerForm) {
        initializeFormValidation(registerForm, registerValidationRules);
        
        
        const confirmPassword = document.getElementById('registerConfirmPassword');
        const password = document.getElementById('registerPassword');
        
        if (confirmPassword && password) {
            confirmPassword.addEventListener('input', function() {
                if (this.value !== password.value) {
                    showFieldError(this, document.getElementById('registerConfirmPasswordError'), 'Пароли не совпадают');
                } else {
                    hideFieldError(this, document.getElementById('registerConfirmPasswordError'));
                }
            });
        }
    }
    
   
    if (authTabs.length > 0) {
        authTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                const tabName = this.getAttribute('data-tab');
                
               
                authTabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                
              
                if (tabName === 'login') {
                    loginForm.classList.add('active');
                    registerForm.classList.remove('active');
                } else {
                    loginForm.classList.remove('active');
                    registerForm.classList.add('active');
                }
            });
        });
        
       
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('action') === 'register') {
            document.querySelector('[data-tab="register"]').click();
        }
    }
    

    const socialButtons = document.querySelectorAll('.btn-social');
    socialButtons.forEach(button => {
        button.addEventListener('click', function() {
           
            showNotification('Авторизация через социальные сети временно недоступна', 'error');
        });
    });
}

function initializeDashboardPage() {

    loadDashboardData();
    

    const addButtons = document.querySelectorAll('[id$="Btn"]');
    addButtons.forEach(button => {
        button.addEventListener('click', function() {
            const buttonId = this.id;
            const entityType = buttonId.replace('add', '').replace('Btn', '').toLowerCase();
            openAddModal(entityType);
        });
    });
    

    initializeTableActions();
}

/**
 * Инициализация страницы данных
 */
function initializeDataPage() {

    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    if (searchInput && searchBtn) {
        const performSearch = () => {
            const query = searchInput.value.toLowerCase();
            filterCardsByQuery(query);
            filterTableByQuery(query);
        };
        
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
    }
    
 
    const categoryFilter = document.getElementById('categoryFilter');
    const statusFilter = document.getElementById('statusFilter');
    const resetFiltersBtn = document.getElementById('resetFilters');
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', applyFilters);
    }
    
    if (statusFilter) {
        statusFilter.addEventListener('change', applyFilters);
    }
    
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', resetFilters);
    }
    
   
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const viewType = this.getAttribute('data-view');
            updateDataView(viewType);
        });
    });
    

    initializePagination();
}

function updateDataView(viewType) {
    const cardsView = document.getElementById('cardsView');
    const tableView = document.getElementById('tableView');
    const viewButtons = document.querySelectorAll('.view-btn');
    
  
    viewButtons.forEach(button => {
        button.classList.toggle('active', button.getAttribute('data-view') === viewType);
    });
    
  
    if (viewType === 'cards') {
        cardsView.classList.add('active');
        tableView.classList.remove('active');
    } else {
        cardsView.classList.remove('active');
        tableView.classList.add('active');
    }
    

    if (isMobile() && viewType === 'table') {
   
        tableView.style.overflowX = 'auto';
    }
}


function applyFilters() {
    const category = document.getElementById('categoryFilter')?.value || 'all';
    const status = document.getElementById('statusFilter')?.value || 'all';
 
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        const cardStatus = card.getAttribute('data-status');
        
        const categoryMatch = category === 'all' || cardCategory === category;
        const statusMatch = status === 'all' || cardStatus === status;
        
        card.style.display = categoryMatch && statusMatch ? 'block' : 'none';
    });
    
    updatePaginationInfo();
}
function resetFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const statusFilter = document.getElementById('statusFilter');
    const searchInput = document.getElementById('searchInput');
    
    if (categoryFilter) categoryFilter.value = 'all';
    if (statusFilter) statusFilter.value = 'all';
    if (searchInput) searchInput.value = '';
    
    applyFilters();
    filterCardsByQuery('');
    filterTableByQuery('');
}

function filterCardsByQuery(query) {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        const title = card.querySelector('.card-title')?.textContent.toLowerCase() || '';
        const description = card.querySelector('.card-description')?.textContent.toLowerCase() || '';
        
        const matches = title.includes(query) || description.includes(query);
        card.style.display = matches ? 'block' : 'none';
    });
    
    updatePaginationInfo();
}

function filterTableByQuery(query) {
    const rows = document.querySelectorAll('#dataTableBody tr');
    rows.forEach(row => {
        const rowText = row.textContent.toLowerCase();
        row.style.display = rowText.includes(query) ? '' : 'none';
    });
}


function initializePagination() {
    const prevButtons = document.querySelectorAll('.pagination-btn.prev');
    const nextButtons = document.querySelectorAll('.pagination-btn.next');
    const pageButtons = document.querySelectorAll('.pagination-page');
    
    prevButtons.forEach(button => {
        button.addEventListener('click', () => navigatePage('prev'));
    });
    
    nextButtons.forEach(button => {
        button.addEventListener('click', () => navigatePage('next'));
    });
    
    pageButtons.forEach(button => {
        button.addEventListener('click', function() {
            const pageNum = parseInt(this.textContent);
            navigateToPage(pageNum);
        });
    });
    
    updatePaginationInfo();
}

function navigatePage(direction) {
    const currentPage = document.querySelector('.pagination-page.active');
    if (!currentPage) return;
    
    let currentPageNum = parseInt(currentPage.textContent);
    
    if (direction === 'prev' && currentPageNum > 1) {
        navigateToPage(currentPageNum - 1);
    } else if (direction === 'next') {
        navigateToPage(currentPageNum + 1);
    }
}

function navigateToPage(pageNum) {
   
    const pageButtons = document.querySelectorAll('.pagination-page');
    pageButtons.forEach(button => {
        const buttonPageNum = parseInt(button.textContent);
        button.classList.toggle('active', buttonPageNum === pageNum);
    });
   
    updatePaginationButtons(pageNum);
    updatePaginationInfo();
}


function updatePaginationButtons(currentPage) {
    const prevButtons = document.querySelectorAll('.pagination-btn.prev');
    const nextButtons = document.querySelectorAll('.pagination-btn.next');
    
    prevButtons.forEach(button => {
        button.disabled = currentPage <= 1;
    });
    
    const totalPages = 10; 
    nextButtons.forEach(button => {
        button.disabled = currentPage >= totalPages;
    });
}


function updatePaginationInfo() {
    const shownItems = document.getElementById('shownItems');
    const totalItems = document.getElementById('totalItems');
    
    if (shownItems) {
        const visibleCards = document.querySelectorAll('.card[style*="block"], .card:not([style])').length;
        shownItems.textContent = visibleCards;
    }
    
    if (totalItems) {
      
        totalItems.textContent = '48';
    }
}


function loadDashboardData() {
  
    
    const programsData = [
        {
            id: 1,
            name: "Помощь детям-сиротам",
            description: "Обеспечение детей из детских домов всем необходимым",
            budget: "₽2,500,000",
            status: "active",
            createdAt: "2023-01-15"
        },
        {
            id: 2,
            name: "Поддержка пожилых людей",
            description: "Регулярная помощь одиноким пожилым людям",
            budget: "₽1,800,000",
            status: "active",
            createdAt: "2023-03-10"
        }
    ];
    
    const volunteersData = [
        {
            id: 1,
            name: "Иванова Анна Сергеевна",
            email: "anna@example.com",
            phone: "+7 (999) 123-45-67",
            direction: "Работа с детьми",
            status: "active",
            registeredAt: "2021-06-15"
        }
    ];
    
    const donationsData = [
        {
            id: 1,
            donor: "Компания 'ТехноПром'",
            amount: "₽500,000",
            program: "Помощь детям-сиротам",
            type: "Корпоративный",
            date: "2023-05-25",
            status: "completed"
        }
    ];
    
    const recipientsData = [
        {
            id: 1,
            name: "Семья Петровых",
            category: "Многодетная семья",
            program: "Экстренная помощь",
            helpProvided: "Материальная помощь",
            receivedAt: "2023-06-12",
            status: "completed"
        }
    ];
    

    fillTable('programsTableBody', programsData, 'programs');
    fillTable('volunteersTableBody', volunteersData, 'volunteers');
    fillTable('donationsTableBody', donationsData, 'donations');
    fillTable('recipientsTableBody', recipientsData, 'recipients');
}

function fillTable(tableId, data, entityType) {
    const tableBody = document.getElementById(tableId);
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    data.forEach(item => {
        const row = document.createElement('tr');
     
        switch (entityType) {
            case 'programs':
                row.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${item.description}</td>
                    <td>${item.budget}</td>
                    <td><span class="status-badge ${item.status}">${getStatusText(item.status)}</span></td>
                    <td>${formatDate(item.createdAt)}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon edit" data-id="${item.id}" data-type="${entityType}">✏️</button>
                            <button class="btn-icon delete" data-id="${item.id}" data-type="${entityType}">🗑️</button>
                        </div>
                    </td>
                `;
                break;
                
            case 'volunteers':
                row.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${item.email}</td>
                    <td>${item.phone}</td>
                    <td>${item.direction}</td>
                    <td><span class="status-badge ${item.status}">${getStatusText(item.status)}</span></td>
                    <td>${formatDate(item.registeredAt)}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon edit" data-id="${item.id}" data-type="${entityType}">✏️</button>
                            <button class="btn-icon delete" data-id="${item.id}" data-type="${entityType}">🗑️</button>
                        </div>
                    </td>
                `;
                break;
                
            case 'donations':
                row.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.donor}</td>
                    <td>${item.amount}</td>
                    <td>${item.program}</td>
                    <td>${item.type}</td>
                    <td>${formatDate(item.date)}</td>
                    <td><span class="status-badge ${item.status}">${getStatusText(item.status)}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon edit" data-id="${item.id}" data-type="${entityType}">✏️</button>
                            <button class="btn-icon delete" data-id="${item.id}" data-type="${entityType}">🗑️</button>
                        </div>
                    </td>
                `;
                break;
                
            case 'recipients':
                row.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${item.category}</td>
                    <td>${item.program}</td>
                    <td>${item.helpProvided}</td>
                    <td>${formatDate(item.receivedAt)}</td>
                    <td><span class="status-badge ${item.status}">${getStatusText(item.status)}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon edit" data-id="${item.id}" data-type="${entityType}">✏️</button>
                            <button class="btn-icon delete" data-id="${item.id}" data-type="${entityType}">🗑️</button>
                        </div>
                    </td>
                `;
                break;
        }
        
        tableBody.appendChild(row);
    });
   
    initializeTableActions();
}

function getStatusText(status) {
    const statusMap = {
        'active': 'Активен',
        'completed': 'Завершен',
        'planned': 'Запланирован',
        'pending': 'В ожидании',
        'inactive': 'Неактивен'
    };
    
    return statusMap[status] || status;
}

function initializeTableActions() {
 
    const editButtons = document.querySelectorAll('.btn-icon.edit');
    editButtons.forEach(button => {
        button.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            const type = this.getAttribute('data-type');
            openEditModal(type, id);
        });
    });
    
    const deleteButtons = document.querySelectorAll('.btn-icon.delete');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            const type = this.getAttribute('data-type');
            const name = this.closest('tr').querySelector('td:nth-child(2)')?.textContent || 'эту запись';
            
            openDeleteConfirm(type, id, name);
        });
    });
}

function openAddModal(entityType) {
    const modalOverlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const modalForm = document.getElementById('modalForm');
    
    if (!modalOverlay || !modalTitle || !modalForm) return;
    
 
    const titles = {
        'program': 'Добавить программу помощи',
        'volunteer': 'Добавить волонтера',
        'donation': 'Добавить пожертвование',
        'recipient': 'Добавить получателя помощи'
    };
    
    modalTitle.textContent = titles[entityType] || 'Добавить запись';
    
    
    let formHTML = '';
    
    switch (entityType) {
        case 'program':
            formHTML = `
                <div class="form-group">
                    <label for="programName" class="form-label">Название программы</label>
                    <input type="text" id="programName" class="form-input" required>
                </div>
                <div class="form-group">
                    <label for="programDescription" class="form-label">Описание</label>
                    <textarea id="programDescription" class="form-input" rows="3" required></textarea>
                </div>
                <div class="form-group">
                    <label for="programBudget" class="form-label">Бюджет</label>
                    <input type="text" id="programBudget" class="form-input" required placeholder="₽">
                </div>
                <div class="form-group">
                    <label for="programStatus" class="form-label">Статус</label>
                    <select id="programStatus" class="form-input" required>
                        <option value="active">Активна</option>
                        <option value="planned">Запланирована</option>
                        <option value="completed">Завершена</option>
                    </select>
                </div>
            `;
            break;
            
        case 'volunteer':
            formHTML = `
                <div class="form-row">
                    <div class="form-group">
                        <label for="volunteerFirstName" class="form-label">Имя</label>
                        <input type="text" id="volunteerFirstName" class="form-input" required>
                    </div>
                    <div class="form-group">
                        <label for="volunteerLastName" class="form-label">Фамилия</label>
                        <input type="text" id="volunteerLastName" class="form-input" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="volunteerEmail" class="form-label">Email</label>
                    <input type="email" id="volunteerEmail" class="form-input" required>
                </div>
                <div class="form-group">
                    <label for="volunteerPhone" class="form-label">Телефон</label>
                    <input type="tel" id="volunteerPhone" class="form-input" required>
                </div>
                <div class="form-group">
                    <label for="volunteerDirection" class="form-label">Направление работы</label>
                    <select id="volunteerDirection" class="form-input" required>
                        <option value="children">Работа с детьми</option>
                        <option value="elderly">Работа с пожилыми</option>
                        <option value="logistics">Логистика</option>
                        <option value="fundraising">Фандрайзинг</option>
                    </select>
                </div>
            `;
            break;
            
        case 'donation':
            formHTML = `
                <div class="form-group">
                    <label for="donationDonor" class="form-label">Жертвователь</label>
                    <input type="text" id="donationDonor" class="form-input" required>
                </div>
                <div class="form-group">
                    <label for="donationAmount" class="form-label">Сумма</label>
                    <input type="text" id="donationAmount" class="form-input" required placeholder="₽">
                </div>
                <div class="form-group">
                    <label for="donationProgram" class="form-label">Программа</label>
                    <select id="donationProgram" class="form-input" required>
                        <option value="children">Помощь детям-сиротам</option>
                        <option value="elderly">Поддержка пожилых людей</option>
                        <option value="emergency">Экстренная помощь</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="donationType" class="form-label">Тип пожертвования</label>
                    <select id="donationType" class="form-input" required>
                        <option value="corporate">Корпоративное</option>
                        <option value="individual">Частное</option>
                        <option value="recurring">Регулярное</option>
                    </select>
                </div>
            `;
            break;
            
        case 'recipient':
            formHTML = `
                <div class="form-group">
                    <label for="recipientName" class="form-label">ФИО или название семьи</label>
                    <input type="text" id="recipientName" class="form-input" required>
                </div>
                <div class="form-group">
                    <label for="recipientCategory" class="form-label">Категория</label>
                    <select id="recipientCategory" class="form-input" required>
                        <option value="family">Семья</option>
                        <option value="child">Ребенок</option>
                        <option value="elderly">Пожилой человек</option>
                        <option value="disabled">Человек с инвалидностью</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="recipientProgram" class="form-label">Программа помощи</label>
                    <select id="recipientProgram" class="form-input" required>
                        <option value="children">Помощь детям-сиротам</option>
                        <option value="elderly">Поддержка пожилых людей</option>
                        <option value="emergency">Экстренная помощь</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="recipientHelp" class="form-label">Оказанная помощь</label>
                    <textarea id="recipientHelp" class="form-input" rows="3" required></textarea>
                </div>
            `;
            break;
    }
    
    modalForm.innerHTML = formHTML;
    

    const modalSubmit = document.getElementById('modalSubmit');
    if (modalSubmit) {
        modalSubmit.onclick = function() {
          
            showNotification('Запись успешно сохранена', 'success');
            closeModal(modalOverlay);
        
            loadDashboardData();
        };
    }
    

    openModal(modalOverlay);
}

function openEditModal(entityType, id) {
    
    openAddModal(entityType); 
    
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle) {
        modalTitle.textContent = 'Редактировать запись';
    }
    

}


function openDeleteConfirm(entityType, id, name) {
    const confirmModalOverlay = document.getElementById('confirmModalOverlay');
    const confirmMessage = document.getElementById('confirmMessage');
    const confirmDelete = document.getElementById('confirmDelete');
    
    if (!confirmModalOverlay || !confirmMessage || !confirmDelete) return;
    

    const entityNames = {
        'programs': 'программу',
        'volunteers': 'волонтера',
        'donations': 'пожертвование',
        'recipients': 'получателя помощи'
    };
    
    confirmMessage.textContent = `Вы уверены, что хотите удалить ${entityNames[entityType] || 'запись'} "${name}"? Это действие нельзя отменить.`;
    

    confirmDelete.onclick = function() {
   
        showNotification('Запись успешно удалена', 'success');
        closeModal(confirmModalOverlay);
 
        loadDashboardData();
    };
    
    openModal(confirmModalOverlay);
}

window.app = {
    showNotification,
    formatNumber,
    formatDate,
    isValidEmail
};