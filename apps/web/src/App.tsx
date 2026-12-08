import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { DEVICE_TYPES, type DeviceType } from '@localdrop/shared';
import { applyServerMessage, initialPresenceState, type PresenceState } from './lib/presence-state';
import { LocalDropClient, buildSocketUrl, type ConnectionStatus } from './lib/ws-client';

const MAX_NAME_LENGTH = 64;

const LANGUAGES = [
  { code: 'pt-BR', label: 'Português' },
  { code: 'en', label: 'English' },
] as const;

export function App() {
  const { t, i18n } = useTranslation();
  const clientRef = useRef<LocalDropClient | null>(null);
  const [name, setName] = useState('');
  const [deviceType, setDeviceType] = useState<DeviceType>('desktop');
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [presence, setPresence] = useState<PresenceState>(initialPresenceState);

  useEffect(() => {
    const client = new LocalDropClient(buildSocketUrl(window.location), {
      onStatus: (next) => {
        setStatus(next);
        if (next === 'disconnected' || next === 'error') setPresence(initialPresenceState);
      },
      onMessage: (message) => setPresence((prev) => applyServerMessage(prev, message)),
    });
    clientRef.current = client;
    return () => {
      client.close();
      clientRef.current = null;
    };
  }, []);

  const trimmedName = name.trim();
  const isConnected = status === 'connected';
  const isBusy = status === 'connecting';
  const canConnect = trimmedName.length > 0 && !isBusy;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const client = clientRef.current;
    if (!client) return;
    if (isConnected) {
      client.close();
    } else if (canConnect) {
      client.connect(trimmedName, deviceType);
    }
  };

  const handleDeviceChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const next = DEVICE_TYPES.find((type) => type === event.target.value);
    if (next) setDeviceType(next);
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 p-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{t('app.name')}</h1>
          <p className="text-sm text-slate-600">{t('app.tagline')}</p>
        </div>
        <select
          aria-label={t('language')}
          value={i18n.language}
          onChange={(event) => void i18n.changeLanguage(event.target.value)}
          className="rounded border border-slate-300 bg-white px-2 py-1 text-sm"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg bg-white p-4 shadow-sm">
        <label className="block text-sm font-medium">
          {t('form.name')}
          <input
            type="text"
            value={name}
            maxLength={MAX_NAME_LENGTH}
            disabled={isConnected || isBusy}
            onChange={(event) => setName(event.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2 disabled:bg-slate-100"
          />
        </label>

        <label className="block text-sm font-medium">
          {t('form.deviceType')}
          <select
            value={deviceType}
            disabled={isConnected || isBusy}
            onChange={handleDeviceChange}
            className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 disabled:bg-slate-100"
          >
            {DEVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`deviceTypes.${type}`)}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center justify-between gap-4">
          <span role="status" className="text-sm text-slate-600">
            {t(`status.${status}`)}
          </span>
          <button
            type="submit"
            disabled={!isConnected && !canConnect}
            className="rounded bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            {isConnected ? t('form.disconnect') : t('form.connect')}
          </button>
        </div>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('peers.title')}</h2>
        {presence.peers.length === 0 ? (
          <p className="text-sm text-slate-600">{t('peers.empty')}</p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-lg bg-white shadow-sm">
            {presence.peers.map((peer) => (
              <li key={peer.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="font-medium">{peer.name}</p>
                  <p className="text-sm text-slate-600">{t(`deviceTypes.${peer.deviceType}`)}</p>
                </div>
                {peer.id === presence.selfId && (
                  <span className="text-xs font-medium text-emerald-700">{t('peers.you')}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
