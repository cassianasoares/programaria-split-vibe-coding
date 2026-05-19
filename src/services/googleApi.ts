import type { Appointment, Email } from '../data/mockData';

export interface GoogleProfile {
  name: string;
  email: string;
  picture: string;
}

export interface GoogleCacheData {
  user: GoogleProfile;
  emails: Email[];
  totalEmails: number;
  unreadEmails: number;
  appointments: Appointment[];
  cachedAt: string;
}

const CACHE_KEY = 'googleDashboardCache';
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const SCOPES = 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email openid';
const DISCOVERY_DOCS = [
  'https://www.googleapis.com/discovery/v1/apis/gmail/v1/rest',
  'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest',
];

let tokenClient: any = null;
let initialized = false;
let accessToken: string | null = null;

const waitForGlobal = async (name: 'google' | 'gapi', timeout = 10000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (window[name]) {
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error(`${name} library did not load in time.`);
};

const parseSender = (from: string) => {
  const match = from.match(/^(.*?)\s*<.*?>$/);
  return match?.[1] || from;
};

const initialsFromSender = (from: string) => {
  const sender = parseSender(from).trim();
  if (!sender) return 'G';
  const parts = sender.split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getCategory = (subject: string, from: string): Email['category'] => {
  const normalized = `${subject} ${from}`.toLowerCase();
  if (/newsletter|promo|update|alert/.test(normalized)) {
    return 'newsletter';
  }
  if (/github|gitlab|notion|slack|zoom|meet|microsoft|google|aws|deploy|deployments?/.test(normalized)) {
    return 'work';
  }
  return 'personal';
};

const formatDate = (dateValue: number) => {
  const date = new Date(dateValue);
  return date.toISOString().split('T')[0];
};

const formatTime = (dateValue: number) => {
  return new Date(dateValue).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const parseDuration = (start: string, end?: string) => {
  if (!start) return 'Sem duração';
  if (!end) return 'Sem duração';
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diff = Math.max(0, endDate.getTime() - startDate.getTime());
  const minutes = Math.round(diff / 60000);
  if (minutes === 0) return 'Sem duração';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours}h` : `${hours}h ${remainder}m`;
};

const guessAppointmentType = (title: string) => {
  const normalized = title.toLowerCase();
  if (/meet|call|interview|sync|planning|review|demo|check-in|standup/.test(normalized)) {
    return 'meeting';
  }
  if (/health|dentist|doctor|gym|yoga|meditação|pilates|pam/.test(normalized)) {
    return 'health';
  }
  return 'personal';
};

export async function initGoogleClient() {
  if (initialized) return;
  await waitForGlobal('google');
  await waitForGlobal('gapi');

  await new Promise<void>((resolve, reject) => {
    window.gapi.load('client', {
      callback: () => resolve(),
      onerror: () => reject(new Error('Falha ao carregar gapi.client')),
    });
  });

  await window.gapi.client.init({
    discoveryDocs: DISCOVERY_DOCS,
  });

  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: (tokenResponse: any) => {
      if (tokenResponse.error) {
        console.error('Token error', tokenResponse);
      }
    },
  });

  initialized = true;
}

const requestGoogleToken = async (promptType: '' | 'consent' = '') => {
  if (!tokenClient) {
    throw new Error('Token client is not initialized.');
  }

  return new Promise<void>((resolve, reject) => {
    tokenClient.callback = (resp: any) => {
      if (resp.error) {
        reject(resp);
        return;
      }
      accessToken = resp.access_token;
      window.gapi.client.setToken({ access_token: resp.access_token });
      resolve();
    };
    tokenClient.requestAccessToken({ prompt: promptType });
  });
};

const getHeaderValue = (headers: any[], name: string) => {
  return headers?.find((header) => header.name === name)?.value || '';
};

export async function fetchGoogleEmails(): Promise<{ emails: Email[]; total: number; unread: number }> {
  const unreadLabel = await window.gapi.client.gmail.users.labels.get({ userId: 'me', id: 'UNREAD' });
  const inboxLabel = await window.gapi.client.gmail.users.labels.get({ userId: 'me', id: 'INBOX' });
  const total = inboxLabel.result?.messagesTotal ?? 0;
  const unread = unreadLabel.result?.messagesUnread ?? 0;

  const listResponse = await window.gapi.client.gmail.users.messages.list({
    userId: 'me',
    labelIds: ['INBOX'],
    maxResults: 6,
  });

  const messages = listResponse.result?.messages || [];
  const emailPromises = messages.map(async (message: any) => {
    const messageResponse = await window.gapi.client.gmail.users.messages.get({
      userId: 'me',
      id: message.id,
      format: 'metadata',
      metadataHeaders: ['From', 'Subject'],
    });

    const headers = messageResponse.result.payload?.headers || [];
    const from = getHeaderValue(headers, 'From');
    const subject = getHeaderValue(headers, 'Subject') || '(Sem assunto)';
    const internalDate = Number(messageResponse.result.internalDate) || Date.now();

    return {
      id: message.id,
      from: parseSender(from),
      fromAvatar: initialsFromSender(from),
      subject,
      preview: messageResponse.result.snippet || '',
      date: formatDate(internalDate),
      time: formatTime(internalDate),
      read: !messageResponse.result.labelIds?.includes('UNREAD'),
      category: getCategory(subject, from),
    } as Email;
  });

  const emails = await Promise.all(emailPromises);
  return { emails, total, unread };
}

const cacheGoogleApiData = (data: GoogleCacheData) => {
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Não foi possível salvar cache do Google:', error);
  }
};

export const loadGoogleApiCache = (): GoogleCacheData | null => {
  try {
    const cached = window.sessionStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    return JSON.parse(cached) as GoogleCacheData;
  } catch (error) {
    console.warn('Falha ao carregar cache do Google:', error);
    return null;
  }
};

export const clearGoogleApiCache = () => {
  try {
    window.sessionStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.warn('Falha ao limpar cache do Google:', error);
  }
};

const getWeekBounds = () => {
  const now = new Date();
  const date = new Date(now);
  const day = date.getDay();
  const monday = new Date(date);
  monday.setDate(date.getDate() - ((day + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 7);
  sunday.setHours(23, 59, 59, 999);
  return { start: monday.toISOString(), end: sunday.toISOString() };
};

export async function fetchGoogleCalendarEvents(): Promise<Appointment[]> {
  const { start, end } = getWeekBounds();
  const eventsResp = await window.gapi.client.calendar.events.list({
    calendarId: 'primary',
    timeMin: start,
    timeMax: end,
    singleEvents: true,
    orderBy: 'startTime',
    maxResults: 6,
  });

  const events = eventsResp.result?.items || [];
  return events.map((event: any) => {
    const startDate = event.start?.dateTime || event.start?.date;
    const endDate = event.end?.dateTime || event.end?.date;
    const date = startDate ? new Date(startDate).toISOString().split('T')[0] : '';
    const time = startDate ? new Date(startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Sem horário';
    const duration = startDate && endDate ? parseDuration(startDate, endDate) : 'Sem duração';

    return {
      id: event.id || `event-${Math.random().toString(36).slice(2, 8)}`,
      title: event.summary || 'Evento do Google Calendar',
      date,
      time,
      duration,
      type: guessAppointmentType(event.summary || ''),
    } as Appointment;
  });
}

export async function fetchGoogleCalendarEventsForRange(startIso: string, endIso: string): Promise<Appointment[]> {
  const eventsResp = await window.gapi.client.calendar.events.list({
    calendarId: 'primary',
    timeMin: startIso,
    timeMax: endIso,
    singleEvents: true,
    orderBy: 'startTime',
    maxResults: 100,
  });

  const events = eventsResp.result?.items || [];
  return events.map((event: any) => {
    const startDate = event.start?.dateTime || event.start?.date;
    const endDate = event.end?.dateTime || event.end?.date;
    const date = startDate ? new Date(startDate).toISOString().split('T')[0] : '';
    const time = startDate ? new Date(startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Sem horário';
    const duration = startDate && endDate ? parseDuration(startDate, endDate) : 'Sem duração';

    return {
      id: event.id || `event-${Math.random().toString(36).slice(2, 8)}`,
      title: event.summary || 'Evento do Google Calendar',
      date,
      time,
      duration,
      type: guessAppointmentType(event.summary || ''),
    } as Appointment;
  });
}

const fetchGoogleUserProfile = async (): Promise<GoogleProfile> => {
  if (!accessToken) {
    throw new Error('Access token unavailable for user profile request.');
  }

  const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error('Falha ao buscar perfil do usuário.');
  }

  const profile = await response.json();
  return {
    name: profile.name || 'Usuário Google',
    email: profile.email || '',
    picture: profile.picture || '',
  };
};

export async function signInWithGoogle() {
  await initGoogleClient();

  try {
    await requestGoogleToken('');
  } catch (silentError) {
    await requestGoogleToken('consent');
  }

  const [emailData, calendarEvents, user] = await Promise.all([
    fetchGoogleEmails(),
    fetchGoogleCalendarEvents(),
    fetchGoogleUserProfile(),
  ]);

  const result = {
    user,
    emails: emailData.emails,
    totalEmails: emailData.total,
    unreadEmails: emailData.unread,
    appointments: calendarEvents,
  };

  cacheGoogleApiData({
    ...result,
    cachedAt: new Date().toISOString(),
  });

  return result;
}
