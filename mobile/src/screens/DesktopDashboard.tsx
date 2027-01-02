/// <reference types="expo/types" />
import React, { useEffect, useState } from 'react';
import QRCode from 'react-native-qrcode-svg';
import { Icon, type IconName } from '../components/Icon';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useApp } from '../context/AppContext';
import { formatTranslated } from '../i18n';
import type { EntryRecord, EventItem, Gate } from '../types';
import { ADMIN_NAV } from './AdminLayout';
import styles from './DesktopDashboard.module.css';

interface DashboardProps {
  activeGate: Gate | null;
  filteredGates: Gate[];
  gateSearch: string;
  onSearch: (value: string) => void;
  onAddGate: () => void;
  onDeleteGate: (gate: Gate) => void;
  onCreateEvent: () => void;
  onDeleteEvent: (event: Pick<EventItem, 'id' | 'name'>) => void;
  qrRef: React.RefObject<HTMLDivElement | null>;
  appQr: string;
  browserQr: string;
  onDownload: () => void;
  onShare: () => void;
  entries: EntryRecord[];
  detailedTable: React.ReactNode;
  onView: (entry: EntryRecord) => void;
  onFilter: () => void;
  onEditTable: () => void;
  onManualEntry: () => void;
}

function Glyph({ name }: { name: IconName }) {
  return <Icon name={name} color="currentColor" size={20} strokeWidth={2} />;
}

function Shield() {
  return (
    <svg viewBox="0 0 52 56" fill="none" aria-hidden="true">
      <path d="M26 3Q17 9 5 11v13q0 19 21 29 21-10 21-29V11Q35 9 26 3Z" fill="#244577" stroke="#e1edff" strokeWidth="2.6" />
      <path d="M26 6Q18 11 8 13v11q0 17 18 26Z" fill="#385b92" />
      <path d="M20 25v-4a6 6 0 0 1 12 0v4" stroke="#fff" strokeWidth="3" />
      <rect x="17" y="24" width="18" height="14" rx="2" fill="#fff" />
      <path d="M26 29v4" stroke="#244577" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function GateIcon() {
  return (
    <svg viewBox="0 0 28 26" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.6" aria-hidden="true">
      <path d="M2 24V5L13 2v19L2 24Zm24 0V5L15 2v19l11 3Z" fill="currentColor" fillOpacity=".17" />
      <path d="M6 4v19M22 4v19M10 12v2m8-2v2" />
    </svg>
  );
}

function Sidebar() {
  const { t, go } = useApp();
  return (
    <aside className={styles.sidebar} id="dashboard-sidebar">
      <div className={styles.brand}>
        <Shield />
        IDYEE
      </div>
      <nav>
        {ADMIN_NAV.map(({ screen, label, icon }) => (
          <button
            key={screen}
            type="button"
            aria-current={screen === 'dashboard' ? 'page' : undefined}
            onClick={() => go(screen)}
          >
            <Glyph name={screen === 'dashboard' ? 'home' : icon} />
            {t(label)}
          </button>
        ))}
        <button type="button" onClick={() => go('notifications')}>
          <Glyph name="bell" />{t('Notification')}
        </button>
      </nav>
      <div className={styles.sidebarFoot}>
        <LanguageSwitcher variant="dark" compact />
        <div className={styles.secure}>
          <Shield />
          <span>{t('Secure access')}<br />{t('Live API mode')}</span>
        </div>
      </div>
    </aside>
  );
}

function Topbar({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) {
  const { admin, go, goBack, canGoBack, logout, notifications, t } = useApp();
  const [open, setOpen] = useState(false);
  const initial = (admin?.contact || 'A').slice(0, 1).toUpperCase();

  return (
    <header className={styles.topbar}>
      <button type="button" aria-label={t('Toggle sidebar')} aria-expanded={expanded} aria-controls="dashboard-sidebar" onClick={onToggle}>
        <Glyph name="menu" />
      </button>
      {canGoBack && (
        <button type="button" onClick={() => goBack('dashboard')}><Glyph name="back" />{t('Back')}</button>
      )}
      <button type="button" className={styles.bell} aria-label={t('Notification')} onClick={() => go('notifications')}>
        <Glyph name="bell" />
        {notifications.length > 0 && <span />}
      </button>
      <div
        className={styles.account}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
        onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
      >
        <button type="button" className={styles.avatar} aria-label={t('Profile')} onClick={() => go('profile')}>
          {initial}
        </button>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {t('Admin')} <Glyph name="chevronDown" />
        </button>
        {open && (
          <div className={styles.dropdown}>
            <button type="button" onClick={() => go('profile')}><Glyph name="user" />{t('Profile')}</button>
            <button type="button" onClick={() => void logout('welcome')}><Glyph name="logout" />{t('Switch View')}</button>
          </div>
        )}
      </div>
    </header>
  );
}

function QrPanel({ activeGate, appQr, browserQr, qrRef, onDownload, onShare }: DashboardProps) {
  const { t, qrType, toggleQrType } = useApp();
  return (
    <section className={styles.panel}>
      <header className={styles.panelHead}>
        <h2><Glyph name="qr" />{t('QR Code')}</h2>
        {activeGate && <span className={styles.active}>{t('Active')}</span>}
      </header>
      {activeGate ? (
        <div className={styles.qrBody}>
          <div className={styles.qrColumn}>
            {/* The poster exporter reads both codes from the same container. */}
            <div className={styles.code} ref={qrRef}>
              <div id="idyee-qr-app" hidden={qrType !== 'app'}>
                <QRCode value={appQr} size={256} color="#061f3f" />
              </div>
              <div id="idyee-qr-browser" hidden={qrType !== 'browser'}>
                <QRCode value={browserQr} size={256} color="#061f3f" />
              </div>
            </div>
            <button type="button" className={styles.switchQr} onClick={toggleQrType}>
              <Glyph name="refresh" />{t('Switch QR')}
            </button>
          </div>
          <div className={styles.qrActions}>
            <h3 title={activeGate.name}>{activeGate.name}</h3>
            <p>{t('Scan through')} {t(qrType === 'app' ? 'IDYEE App' : 'Google Lens')}</p>
            <button type="button" className={styles.primary} onClick={onDownload}>
              <Glyph name="download" />{t('Download QR')}
            </button>
            <button type="button" className={styles.outline} onClick={onShare}>
              <Glyph name="share" />{t('Share QR')}
            </button>
          </div>
        </div>
      ) : <div className={styles.empty}>{t('No Gate Selected')}</div>}
    </section>
  );
}

function GatePanel({ activeGate, filteredGates, gateSearch, onSearch, onAddGate, onDeleteGate, onCreateEvent }: DashboardProps) {
  const { language, t, setSelectedGateId } = useApp();
  return (
    <section className={styles.panel}>
      <header className={styles.panelHead}>
        <h2><GateIcon />{t('Manage gates')}</h2>
        <button type="button" className={styles.primary} onClick={onAddGate}>
          <Glyph name="plus" />{t('Add Gate')}
        </button>
        <button type="button" className={styles.light} onClick={onCreateEvent}>
          <Glyph name="calendar" />{t('Create Event')}
        </button>
      </header>
      <div className={styles.gateBody}>
        <label className={styles.search}>
          <Glyph name="search" />
          <input
            type="search"
            aria-label={t('Search gates...')}
            placeholder={t('Search gates...')}
            value={gateSearch}
            onChange={e => onSearch(e.target.value)}
          />
        </label>
        <div className={styles.gateList}>
          {filteredGates.map(gate => (
            <div key={gate.id} className={styles.gate} data-selected={gate.id === activeGate?.id}>
              <button
                type="button"
                className={styles.gateChoice}
                aria-pressed={gate.id === activeGate?.id}
                onClick={() => setSelectedGateId(gate.id)}
                title={gate.name + ' · ' + formatTranslated(language, 'gateSummary', {
                  exitEnabled: gate.exitEnabled ? 1 : 0, count: gate.fields.length,
                })}
              >
                <GateIcon /><span>{gate.name}</span><Glyph name="chevronDown" />
              </button>
              <button type="button" className={styles.delete} aria-label={t('Delete Gate') + ' ' + gate.name} onClick={() => onDeleteGate(gate)}>
                <Glyph name="trash" />
              </button>
            </div>
          ))}
          {!filteredGates.length && <div className={styles.empty}>{t('No matching gates')}</div>}
        </div>
      </div>
    </section>
  );
}

function RecentEntries({ entries, activeGate, onView, detailedTable, onFilter, onEditTable, onManualEntry }: DashboardProps) {
  const { go, t, language, entries: records } = useApp();
  const [details, setDetails] = useState(false);
  const [updated, setUpdated] = useState(() => new Date());
  useEffect(() => setUpdated(new Date()), [records]);
  const showExit = activeGate?.exitEnabled;
  const locale = language + '-IN';

  return (
    <section className={styles.panel}>
      <header className={styles.panelHead}>
        <h2>
          <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M3 5h1m5 0h12M3 12h1m5 0h12M3 19h1m5 0h12" />
          </svg>
          {t('Recent entries')}
        </h2>
        <span className={styles.live}>{t('Live Update')}</span>
        <button type="button" onClick={onFilter}><Glyph name="filter" />{t('Filter')}</button>
        <button type="button" onClick={onEditTable} disabled={!activeGate}><Glyph name="table" />{t('Add Table')}</button>
        <button type="button" onClick={onManualEntry} disabled={!activeGate}><Glyph name="plus" />{t('Manual Entry')}</button>
      </header>
      {details ? <div className={styles.details}>{detailedTable}</div> : (
        <div className={styles.records}>
          <table aria-label={t('Recent entries')}>
            <thead>
              <tr>
                <th>#</th><th>{t('Name')}</th><th>{t('Mobile No.')}</th>
                <th>{t('Gate')}</th><th>{t('Entry time')}</th>
                {showExit && <><th>{t('Exit time')}</th><th>{t('Status')}</th></>}
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, index) => (
                <tr key={entry.id} onClick={() => onView(entry)}>
                  <td>{index + 1}</td>
                  <td>
                    <button type="button" aria-label={t('View') + ' ' + entry.name} title={entry.name}>{entry.name}</button>
                  </td>
                  <td>{entry.mobile}</td>
                  <td title={entry.gateName}>{entry.gateName}</td>
                  <td>{entry.entryTime}</td>
                  {showExit && (
                    <>
                      <td>{entry.exitTime || '—'}</td>
                      <td><span className={entry.exitTime ? styles.exited : styles.inside}>{t(entry.exitTime ? 'Exited' : 'Inside')}</span></td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {!entries.length && <div className={styles.empty}>{t('No entries for this gate yet.')}</div>}
        </div>
      )}
      <footer className={styles.tableFooter}>
        <span>
          <Glyph name="clock" />
          {t('Last updated')} {updated.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}, {updated.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
        <button type="button" onClick={() => setDetails(!details)}>
          <Glyph name="table" />{t(details ? 'Show summary' : 'Show all columns')}
        </button>
        <button type="button" className={styles.outline} onClick={() => go('entries')}>
          {t('View all entries')}<Glyph name="arrow" />
        </button>
      </footer>
    </section>
  );
}

function EventsPanel({ onDeleteEvent }: Pick<DashboardProps, 'onDeleteEvent'>) {
  const { events, loadEventDetail, go, t } = useApp();
  if (!events.length) return null;
  return (
    <section className={styles.panel}>
      <header className={styles.panelHead}><h2><Glyph name="calendar" />{t('Manage events')}</h2></header>
      {events.map(({ id, name, startDate, endDate, eventCode }) => (
        <div key={id} className={styles.event}>
          <strong>{name}</strong>
          <span>{startDate} – {endDate} • {t('ID')} {eventCode}</span>
          <button type="button" className={styles.outline} onClick={async () => {
            await loadEventDetail(id);
            go('eventManage');
          }}>{t('Manage')}</button>
          <button type="button" className={styles.delete} aria-label={t('Delete Event') + ' ' + name} onClick={() => onDeleteEvent({ id, name })}>
            <Glyph name="trash" />
          </button>
        </div>
      ))}
    </section>
  );
}

export function DesktopDashboard(props: DashboardProps) {
  const { t, language } = useApp();
  const [expanded, setExpanded] = useState(true);
  return (
    <div className={styles.dashboard} lang={language}>
      {expanded && <Sidebar />}
      <div className={styles.workspace}>
        <Topbar expanded={expanded} onToggle={() => setExpanded(!expanded)} />
        <main className={styles.content}>
          <div className={styles.heading}>
            <h1>{t('Dashboard')}</h1>
            <p>{t('Manage your gates, view entries and more')}</p>
          </div>
          <div className={styles.panels}>
            <QrPanel {...props} />
            <GatePanel {...props} />
          </div>
          <RecentEntries {...props} />
          <EventsPanel onDeleteEvent={props.onDeleteEvent} />
        </main>
      </div>
    </div>
  );
}
