import { savePushToken } from "../services/EmployeePortalService";
import NotificationService from "../services/NotificationService";

const SEEN_KEY = "hr_push_alert_seen_id";
let started = false;
let stopFn = null;

function firebaseWebConfig() {
  const apiKey = String(import.meta.env.VITE_FIREBASE_API_KEY || "").trim();
  const projectId = String(import.meta.env.VITE_FIREBASE_PROJECT_ID || "").trim();
  const messagingSenderId = String(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "").trim();
  const appId = String(import.meta.env.VITE_FIREBASE_APP_ID || "").trim();
  if (!apiKey || !projectId || !messagingSenderId || !appId) return null;
  return {
    apiKey,
    authDomain: String(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "").trim() || undefined,
    projectId,
    storageBucket: String(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "").trim() || undefined,
    messagingSenderId,
    appId,
  };
}

function showDeviceAlert(title, body, url = "/dashboard") {
  try {
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      const n = new Notification(title || "HR approval", {
        body: body || "",
        icon: "/vite.svg",
        tag: `hr-${Date.now()}`,
      });
      n.onclick = () => {
        try {
          window.focus();
          if (url) window.location.href = url;
        } catch {
          /* ignore */
        }
        n.close();
      };
    }
  } catch {
    /* ignore */
  }
  if (navigator.serviceWorker?.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: "notify",
      title: title || "HR approval",
      body: body || "",
      url,
    });
  }
}

function linkForNotification(item) {
  const type = String(item?.type || item?.data?.type || "").toLowerCase();
  if (
    type.includes("covering") ||
    type === "leave_status" ||
    type === "missed_punch" ||
    type === "hr_notice"
  ) {
    return "/employee-portal";
  }
  return "/dashboard";
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register("/sw-hr.js");
  } catch {
    return null;
  }
}

async function ensurePermission() {
  if (typeof Notification === "undefined") return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  try {
    const result = await Notification.requestPermission();
    return result === "granted";
  } catch {
    return false;
  }
}

/** When Firebase web messaging is configured, register a real FCM token for background push. */
async function registerFcmTokenIfConfigured(registration) {
  const config = firebaseWebConfig();
  if (!config || !registration) return;
  try {
    const { initializeApp, getApps } = await import("firebase/app");
    const { getMessaging, getToken, isSupported } = await import("firebase/messaging");
    if (!(await isSupported())) return;
    const app = getApps().length ? getApps()[0] : initializeApp(config);
    const messaging = getMessaging(app);
    const vapidKey = String(import.meta.env.VITE_FIREBASE_VAPID_KEY || "").trim();
    const token = await getToken(messaging, {
      serviceWorkerRegistration: registration,
      ...(vapidKey ? { vapidKey } : {}),
    });
    if (token) {
      await savePushToken({ token, platform: "web" });
    }
  } catch {
    /* FCM web optional — browser polling alerts still work */
  }
}

async function pollAndAlert() {
  try {
    const list = await NotificationService.getNotifications(12);
    const latest = list?.[0];
    if (!latest?.id) return;
    const last = Number(localStorage.getItem(SEEN_KEY) || 0);
    const id = Number(latest.id);
    if (id > last) {
      if (last > 0) {
        showDeviceAlert(
          latest.title || "HR notification",
          latest.message || "",
          linkForNotification(latest)
        );
      }
      localStorage.setItem(SEEN_KEY, String(id));
    }
  } catch {
    /* ignore */
  }
}

/**
 * Enable OS/browser notifications for Admin (PC) and Employee (mobile/PC).
 * Polls the inbox so every new approval request pops a device alert while logged in.
 * Also registers FCM when VITE_FIREBASE_* (+ optional VAPID) is set.
 */
export async function startPushAlerts() {
  if (started) return stopFn;
  started = true;

  const registration = await registerServiceWorker();
  await ensurePermission();
  await registerFcmTokenIfConfigured(registration);

  await pollAndAlert();
  const timer = setInterval(pollAndAlert, 20000);
  const onVisible = () => {
    if (document.visibilityState === "visible") pollAndAlert();
  };
  document.addEventListener("visibilitychange", onVisible);

  stopFn = () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisible);
    started = false;
    stopFn = null;
  };
  return stopFn;
}

export function requestPushPermissionOnce() {
  return startPushAlerts();
}
