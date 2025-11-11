    import CONFIG from '../config.js';

    const NotificationHelper = {
    async requestPermission() {
        if (!('Notification' in window)) {
        alert('Browser tidak mendukung notifikasi.');
        return false;
        }

        const permission = await Notification.requestPermission();
        return permission === 'granted';
    },

    async subscribeUserToPush() {
        if (!('serviceWorker' in navigator)) return;

        const reg = await navigator.serviceWorker.ready;

        const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this._urlBase64ToUint8Array(CONFIG.VAPID_PUBLIC_KEY),
        });

        console.log('Push Subscription:', subscription);
        return subscription;
    },

    _urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
        const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
        const rawData = atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    },
    };

    export default NotificationHelper;
