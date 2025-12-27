
const firebaseConfig = {
    apiKey: "AIzaSyDqwe123asd456fgh789jkl012mno345pqr",
    authDomain: "charity-fund-db.firebaseapp.com",
    projectId: "charity-fund-db",
    storageBucket: "charity-fund-db.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abc123def456ghi789jkl"
};


if (typeof firebase === 'undefined') {
    console.error('Firebase SDK не загружен');
} else {
   
    if (!firebase.apps.length) {
        try {
            firebase.initializeApp(firebaseConfig);
            console.log('Firebase успешно инициализирован');
        } catch (error) {
            console.error('Ошибка инициализации Firebase:', error);
        }
    } else {
        console.log('Firebase уже инициализирован');
    }
}


window.firebaseApp = firebase.app();
window.firebaseAuth = firebase.auth ? firebase.auth() : null;
window.firebaseDb = firebase.firestore ? firebase.firestore() : null;
window.firebaseStorage = firebase.storage ? firebase.storage() : null;


window.isFirebaseReady = !!firebase.auth;

console.log('Firebase config loaded');