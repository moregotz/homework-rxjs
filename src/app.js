import { interval } from 'rxjs';
import { switchMap, catchError, of, startWith } from 'rxjs';
import { ajax } from 'rxjs/ajax';

export default class MessagesPage {
    constructor(container) {
        this.container = container;
        this.POLL_INTERVAL = 3000;
        this.SUBJECT_MAX_LENGTH = 15;
    }

    init() {
        this.renderPage();
        this.startPolling();
    }

    renderPage() {
        this.container.innerHTML = `
      <div class="main_page">
        <header class="header">
          <h1 class="header__title">Входящие сообщения</h1>
          <div class="header__status" id="status">Ожидание соединения…</div>
        </header>
        <table class="messages-table" id="messages">
          <thead>
            <tr>
              <th class="col-from">От</th>
              <th class="col-subject">Тема</th>
              <th class="col-date">Получено</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
    `;
        this.tbody = this.container.querySelector('#messages tbody');
        this.statusEl = this.container.querySelector('#status');
    }

    formatDate(timestamp) {
        const d = new Date(timestamp * 1000);
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const MM = String(d.getMonth() + 1).padStart(2, '0');
        const yyyy = d.getFullYear();
        return `${hh}:${mm} ${dd}.${MM}.${yyyy}`;
    }

    truncateSubject(subject) {
        if (!subject) return '';
        return subject.length > this.SUBJECT_MAX_LENGTH
            ? subject.slice(0, this.SUBJECT_MAX_LENGTH) + '…'
            : subject;
    }

    createRow(msg) {
        const tr = document.createElement('tr');
        tr.className = 'new-message';
        tr.innerHTML = `
      <td>${msg.from}</td>
      <td title="${msg.subject}">${this.truncateSubject(msg.subject)}</td>
      <td class="col-date">${this.formatDate(msg.received)}</td>
    `;
        return tr;
    }

    startPolling() {
        interval(this.POLL_INTERVAL).pipe(
            startWith(0),
            switchMap(() =>
                ajax.getJSON('/messages/unread').pipe(
                    catchError(() => of({ status: 'ok', messages: [] }))
                )
            )
        ).subscribe({
            next: (data) => {
                const messages = data?.messages ?? [];

                if (messages.length > 0) {
                    const fragment = document.createDocumentFragment();
                    for (const msg of messages) {
                        fragment.appendChild(this.createRow(msg));
                    }
                    this.tbody.insertBefore(fragment, this.tbody.firstChild);
                }

                this.statusEl.textContent = 'Обновлено: ' + new Date().toLocaleTimeString('ru-RU');
            },
            error: () => { },
        });
    }
}