import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { NOTIFICATION_KEYS } from '../theme';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true
  })
});

export async function registerForPushNotifications() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'AquaPure Alerts',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#5CE1E6'
      });
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  } catch (_) {
    return false;
  }
}

export async function getFcmDeviceToken() {
  try {
    const granted = await registerForPushNotifications();
    if (!granted) return null;
    const tokenObj = await Notifications.getDevicePushTokenAsync();
    return tokenObj?.data ? String(tokenObj.data) : null;
  } catch (_) {
    return null;
  }
}

export async function sendLocalPushNotification(title, body) {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true
      },
      trigger: null
    });
  } catch (_) {}
}

export async function sendEmailAlert({ toEmail, toName, subject, message }) {
  const { emailjsServiceId, emailjsTemplateId, emailjsPublicKey } =
    NOTIFICATION_KEYS;
  if (!emailjsServiceId || !emailjsTemplateId || !emailjsPublicKey || !toEmail) {
    console.warn('[EmailJS] Skipped - missing config or toEmail', {
      hasService: Boolean(emailjsServiceId),
      hasTemplate: Boolean(emailjsTemplateId),
      hasKey: Boolean(emailjsPublicKey),
      toEmail
    });
    return false;
  }
  try {
    console.log('[EmailJS] Sending to:', toEmail, 'service:', emailjsServiceId);
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        origin: 'http://localhost'
      },
      body: JSON.stringify({
        service_id: emailjsServiceId,
        template_id: emailjsTemplateId,
        user_id: emailjsPublicKey,
        template_params: {
          to_email: toEmail,
          to_name: toName || 'Customer',
          subject,
          message
        }
      })
    });
    if (!res.ok) {
      console.warn('[EmailJS] Failed:', res.status, await res.text());
    } else {
      console.log('[EmailJS] Sent OK!');
    }
    return res.ok;
  } catch (err) {
    console.warn('[EmailJS] Error:', err.message);
    return false;
  }
}

export async function sendSmsAlert({ phone, message }) {
  const { textbeeApiKey, textbeeDeviceId } = NOTIFICATION_KEYS;
  if (!textbeeApiKey || !textbeeDeviceId || !phone) {
    return false;
  }
  try {
    const res = await fetch(
      `https://api.textbee.dev/api/v1/gateway/devices/${textbeeDeviceId}/send-sms`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': textbeeApiKey
        },
        body: JSON.stringify({
          recipients: [phone],
          message
        })
      }
    );
    return res.ok;
  } catch (_) {
    return false;
  }
}
