
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('auth.html')) {
     
        waitForFirebase().then(() => {
            initializeAuth();
        }).catch(error => {
            console.error('Firebase не загружен:', error);
            showNotification('Ошибка загрузки системы аутентификации', 'error');
        });
    }
    
  
    checkAuthState();
});

function waitForFirebase() {
    return new Promise((resolve, reject) => {
        let attempts = 0;
        const maxAttempts = 50; 
        
        const checkFirebase = () => {
            attempts++;
            
            if (window.firebase && window.firebase.auth) {
                console.log('Firebase готов к использованию');
                resolve();
            } else if (attempts >= maxAttempts) {
                reject(new Error('Firebase не загрузился за отведенное время'));
            } else {
                setTimeout(checkFirebase, 100);
            }
        };
        
        checkFirebase();
    });
}


function checkAuthState() {
    if (window.firebase && window.firebase.auth) {
        firebase.auth().onAuthStateChanged(function(user) {
            if (user) {
            
                updateUIForAuthUser(user);
            } else {
                
                updateUIForUnauthUser();
            }
        });
    } else {
        console.warn('Firebase не загружен, проверка состояния невозможна');
    }
}


function initializeAuth() {
    console.log('Инициализация аутентификации...');
    
   
    if (!window.firebase || !window.firebase.auth) {
        console.error('Firebase не готов для аутентификации');
        showNotification('Ошибка инициализации аутентификации', 'error');
        return;
    }
    
   
    initLoginForm();
    initRegisterForm();
    
    
    initPasswordRecovery();
}


function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    
    const validationRules = {
        loginEmail: {
            required: true,
            email: true,
            message: 'Введите корректный email адрес'
        },
        loginPassword: {
            required: true,
            minLength: 6,
            message: 'Пароль должен содержать минимум 6 символов'
        }
    };
    
   
    initializeFormValidation(loginForm, validationRules);
    
  
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (validateForm(loginForm, validationRules)) {
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            try {
            
                const submitButton = loginForm.querySelector('button[type="submit"]');
                const originalText = submitButton.textContent;
                submitButton.innerHTML = '<span class="loading-spinner"></span> Вход...';
                submitButton.disabled = true;
                
             
                const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
                
                showNotification('Вход выполнен успешно!', 'success');
                
               
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
                
            } catch (error) {
                console.error('Ошибка входа:', error);
                
                let errorMessage = 'Ошибка входа';
                switch (error.code) {
                    case 'auth/user-not-found':
                    case 'auth/wrong-password':
                        errorMessage = 'Неверный email или пароль';
                        break;
                    case 'auth/invalid-email':
                        errorMessage = 'Неверный формат email';
                        break;
                    case 'auth/user-disabled':
                        errorMessage = 'Аккаунт отключен';
                        break;
                    case 'auth/too-many-requests':
                        errorMessage = 'Слишком много попыток входа. Попробуйте позже';
                        break;
                }
                
                showNotification(errorMessage, 'error');
                
               
                const submitButton = loginForm.querySelector('button[type="submit"]');
                submitButton.textContent = 'Войти';
                submitButton.disabled = false;
            }
        }
    });
}


function initRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;
    
    const validationRules = {
        registerFirstName: {
            required: true,
            minLength: 2,
            message: 'Имя должно содержать минимум 2 символа'
        },
        registerLastName: {
            required: true,
            minLength: 2,
            message: 'Фамилия должна содержать минимум 2 символа'
        },
        registerEmail: {
            required: true,
            email: true,
            message: 'Введите корректный email адрес'
        },
        registerPhone: {
            required: true,
            pattern: /^(\+7|8)[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/,
            message: 'Введите корректный номер телефона'
        },
        registerPassword: {
            required: true,
            minLength: 8,
            message: 'Пароль должен содержать минимум 8 символов'
        }
    };
    
    
    initializeFormValidation(registerForm, validationRules);
    
   
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (validateForm(registerForm, validationRules)) {
            const firstName = document.getElementById('registerFirstName').value;
            const lastName = document.getElementById('registerLastName').value;
            const email = document.getElementById('registerEmail').value;
            const phone = document.getElementById('registerPhone').value;
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('registerConfirmPassword').value;
            const acceptTerms = document.getElementById('acceptTerms').checked;
            
         
            if (!acceptTerms) {
                showNotification('Необходимо принять условия использования', 'error');
                return;
            }
            
            if (password !== confirmPassword) {
                showNotification('Пароли не совпадают', 'error');
                return;
            }
            
            try {
             
                const submitButton = registerForm.querySelector('button[type="submit"]');
                const originalText = submitButton.textContent;
                submitButton.innerHTML = '<span class="loading-spinner"></span> Регистрация...';
                submitButton.disabled = true;
                
               
                const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
                const user = userCredential.user;
                
                
                await user.updateProfile({
                    displayName: `${firstName} ${lastName}`
                });
                
                try {
                    await createUserInFirestore(user, {
                        firstName,
                        lastName,
                        phone,
                        role: 'volunteer'
                    });
                } catch (firestoreError) {
                    console.warn('Не удалось создать запись в Firestore:', firestoreError);
                   
                }
                
                showNotification('Регистрация прошла успешно!', 'success');
                
              
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
                
            } catch (error) {
                console.error('Ошибка регистрации:', error);
                
                let errorMessage = 'Ошибка регистрации';
                switch (error.code) {
                    case 'auth/email-already-in-use':
                        errorMessage = 'Пользователь с таким email уже зарегистрирован';
                        break;
                    case 'auth/invalid-email':
                        errorMessage = 'Неверный формат email';
                        break;
                    case 'auth/weak-password':
                        errorMessage = 'Пароль слишком слабый. Используйте минимум 8 символов';
                        break;
                }
                
                showNotification(errorMessage, 'error');
                
               
                const submitButton = registerForm.querySelector('button[type="submit"]');
                submitButton.textContent = 'Зарегистрироваться';
                submitButton.disabled = false;
            }
        }
    });
}

async function createUserInFirestore(user, additionalData = {}) {
    if (!firebase.firestore) {
        throw new Error('Firestore не доступен');
    }
    
    try {
        await firebase.firestore().collection('users').doc(user.uid).set({
            email: user.email,
            displayName: user.displayName || '',
            firstName: additionalData.firstName || '',
            lastName: additionalData.lastName || '',
            phone: additionalData.phone || '',
            role: additionalData.role || 'volunteer',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        });
    } catch (error) {
        console.error('Ошибка создания пользователя в Firestore:', error);
        throw error;
    }
}

async function logout() {
    try {
        await firebase.auth().signOut();
        showNotification('Вы успешно вышли из системы', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } catch (error) {
        console.error('Ошибка выхода:', error);
        showNotification('Ошибка при выходе из системы', 'error');
    }
}

function updateUIForAuthUser(user) {

    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        const loginLink = navMenu.querySelector('.btn-login');
        if (loginLink) {
            loginLink.textContent = user.displayName || 'Профиль';
            loginLink.href = 'dashboard.html';
        }
    }

    if (!document.querySelector('.logout-link')) {
        addLogoutButton();
    }

    const userNameElement = document.querySelector('.user-name');
    if (userNameElement && user.displayName) {
        userNameElement.textContent = user.displayName;
    }
}

function updateUIForUnauthUser() {
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        const loginLink = navMenu.querySelector('.btn-login');
        if (loginLink) {
            loginLink.textContent = 'Войти';
            loginLink.href = 'auth.html';
        }

        const logoutLink = navMenu.querySelector('.logout-link');
        if (logoutLink) {
            logoutLink.parentElement.remove();
        }
    }
}

function addLogoutButton() {
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        const logoutButton = document.createElement('li');
        logoutButton.innerHTML = `
            <a href="#" class="nav-link logout-link" id="logoutLink">
                <span class="logout-icon">🚪</span>
                Выйти
            </a>
        `;
        navMenu.appendChild(logoutButton);
        
        document.getElementById('logoutLink').addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
}

window.authModule = {
    logout,
    getUser: () => firebase.auth().currentUser
};