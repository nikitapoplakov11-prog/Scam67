// Подключаем необходимые скрипты Firebase (версии строго совпадают с index.html)
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

// Твой конфиг Firebase (КЛЮЧИ НЕ ТРОНУТЫ)
const firebaseConfig = {
  apiKey: "AIzaSyAEpQDIuY1lmsUEjncYjKMNAHg256lW3tw",
  authDomain: "max-2-6d3fe.firebaseapp.com",
  projectId: "max-2-6d3fe",
  storageBucket: "max-2-6d3fe.firebasestorage.app",
  messagingSenderId: "585093734631",
  appId: "1:585093734631:web:355768a7f9ade5b694c242",
  measurementId: "G-B0CT46Y1LQ"
};

// Инициализируем Firebase внутри фонового процесса Service Worker
firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// ОБРАБОТЧИК ФОНОВЫХ СООБЩЕНИЙ (КОГДА САЙТ ЗАКРЫТ ИЛИ СВЕРНУТ)
messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Получено фоновое сообщение', payload);

    // Достаем заголовок и текст. Они могут прийти либо в payload.notification, либо в payload.data
    const notificationTitle = payload.notification?.title  payload.data?.title  'Новое сообщение';
    const notificationOptions = {
        body: payload.notification?.body  payload.data?.body  'У вас новое сообщение',
        icon: 'https://ui-avatars.com/api/?name=Scam&background=0088cc&color=fff', // Иконка пуша
        badge: 'https://ui-avatars.com/api/?name=S&background=0088cc&color=fff', // Маленькая иконка для шторки уведомлений
        data: {
            url: payload.data?.url || self.location.origin, // Ссылка, которую откроет клик
            chatId: payload.data?.chatId || null
        }
    };

    // Показываем системное уведомление на устройстве
    return self.registration.showNotification(notificationTitle, notificationOptions);
});

// ОБРАБОТЧИК КЛИКА ПО УВЕДОМЛЕНИЮ
self.addEventListener('notificationclick', (event) => {
    console.log('[firebase-messaging-sw.js] Пользователь нажал на уведомление');
    
    // Закрываем плашку уведомления
    event.notification.close();

    const urlToOpen = event.notification.data?.url || '/';

    // Проверяем, открыт ли уже мессенджер в какой-нибудь вкладке
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
            // Если вкладка уже открыта, просто переключаем фокус на нее
            for (let i = 0; i < windowClients.length; i++) {
                const client = windowClients[i];
                if (client.url.includes(self.location.origin) && 'focus' in client) {
                    return client.focus();
                }
            }
            // Если сайт полностью закрыт, открываем новую вкладку с сайтом
            if (clients.openWindow) {
                return clients.openWindow(urlToOpen);
            }
        })
    );
});