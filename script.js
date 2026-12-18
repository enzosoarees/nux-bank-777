(() => {
  'use strict';

  const STORAGE_KEY = 'nux-bank-777-demo-v1';
  const STARTING_BALANCE = 8777.77;
  const sampleTransactions = [
    { title: 'Café Nebulosa', detail: 'Hoje · compra fictícia', amount: -18.5, icon: '☕' },
    { title: 'Créditos imaginários', detail: 'Ontem · entrada demonstrativa', amount: 777, icon: '✦' },
    { title: 'Loja Pixel', detail: '16 dez · compra fictícia', amount: -42.9, icon: '◇' }
  ];
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const toast = $('#toast');
  let toastTimer;
  let state = readState();

  function defaultState() {
    return { balance: STARTING_BALANCE, accountNumber: makeAccountNumber(), transferCount: 0, transfers: [] };
  }

  function makeAccountNumber() {
    const digits = String(Math.floor(100000 + Math.random() * 900000));
    return `777 · ${digits.slice(0, 3)} ${digits.slice(3)}`;
  }

  function readState() {
    let raw;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      showToast('O armazenamento local não está disponível neste navegador.');
      return defaultState();
    }

    if (!raw) return defaultState();
    try {
      const saved = JSON.parse(raw);
      if (
        typeof saved.balance !== 'number' ||
        !Number.isFinite(saved.balance) ||
        typeof saved.transferCount !== 'number' ||
        !Number.isFinite(saved.transferCount) ||
        !Array.isArray(saved.transfers)
      ) {
        throw new TypeError('Formato de demonstração inválido.');
      }
      return {
        balance: Math.max(0, saved.balance),
        accountNumber: /^777 · \d{3} \d{3}$/.test(saved.accountNumber) ? saved.accountNumber : makeAccountNumber(),
        transferCount: Math.max(0, Math.floor(saved.transferCount)),
        transfers: saved.transfers.filter((item) =>
          item &&
          typeof item.recipient === 'string' &&
          typeof item.amount === 'number' &&
          Number.isFinite(item.amount) &&
          typeof item.createdAt === 'number'
        ).slice(0, 100)
      };
    } catch (error) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (storageError) {
        showToast('Os dados locais estão inválidos e não puderam ser removidos.');
        return defaultState();
      }
      showToast('Os dados locais inválidos foram reiniciados.');
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      showToast('Não foi possível salvar a simulação neste navegador.');
      return false;
    }
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3500);
  }

  function currency(value) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  }

  function formatDate(timestamp) {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(timestamp));
  }

  function renderTransactions() {
    const list = $('#transaction-list');
    if (!list) return;
    list.replaceChildren();

    const dynamic = state.transfers.map((transfer) => ({
      title: `Transferência para ${transfer.recipient}`,
      detail: `${formatDate(transfer.createdAt)} · SIMULAÇÃO`,
      amount: -transfer.amount,
      icon: '↗'
    }));
    [...dynamic, ...sampleTransactions].slice(0, 5).forEach((item) => {
      const row = document.createElement('div');
      row.className = 'transaction-row';
      const icon = document.createElement('span');
      icon.className = 'transaction-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = item.icon;
      const meta = document.createElement('span');
      meta.className = 'transaction-meta';
      const title = document.createElement('b');
      title.textContent = item.title;
      const detail = document.createElement('small');
      detail.textContent = item.detail;
      meta.append(title, detail);
      const amount = document.createElement('span');
      amount.className = `transaction-amount${item.amount > 0 ? ' credit' : ''}`;
      amount.textContent = `${item.amount > 0 ? '+' : '−'} ${currency(Math.abs(item.amount))}`;
      row.append(icon, meta, amount);
      list.append(row);
    });
  }

  function renderAdminActivity() {
    const list = $('#admin-activity');
    if (!list) return;
    list.replaceChildren();
    if (state.transfers.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'activity-empty';
      empty.textContent = 'Nenhuma simulação feita ainda. As atividades aparecerão aqui, somente neste navegador.';
      list.append(empty);
      return;
    }
    state.transfers.slice(0, 5).forEach((transfer) => {
      const item = document.createElement('div');
      item.className = 'activity-item';
      const bullet = document.createElement('span');
      bullet.className = 'activity-bullet';
      bullet.setAttribute('aria-hidden', 'true');
      bullet.textContent = '✦';
      const text = document.createElement('span');
      const title = document.createElement('b');
      title.textContent = `Transferência simulada para ${transfer.recipient} · ${currency(transfer.amount)}`;
      const date = document.createElement('small');
      date.textContent = `${formatDate(transfer.createdAt)} · registro local`;
      text.append(title, date);
      item.append(bullet, text);
      list.append(item);
    });
  }

  function renderState() {
    $('#balance-value').textContent = currency(state.balance);
    $('#account-number').textContent = state.accountNumber;
    $('#available-balance').textContent = currency(state.balance);
    $('#simulation-count').textContent = String(state.transferCount);
    $('#amount').max = state.balance.toFixed(2);
    renderTransactions();
    renderAdminActivity();
  }

  function setPage(name) {
    const page = $(`#page-${name}`);
    if (!page) return;
    $$('.page-view').forEach((view) => {
      const active = view === page;
      view.classList.toggle('is-active', active);
      view.hidden = !active;
    });
    const labels = {
      overview: 'Visão geral',
      transfer: 'Transferir',
      cards: 'Meus cartões',
      admin: 'Painel administrativo',
      receipt: 'Comprovante',
      prank: 'Pegadinha 777'
    };
    $('#page-breadcrumb').textContent = labels[name] || 'NUX BANK';
    $$('[data-page]').forEach((button) => {
      const active = button.dataset.page === name;
      button.classList.toggle('is-active', active);
      if (button.matches('button')) button.setAttribute('aria-current', active ? 'page' : 'false');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showApplication(page = 'overview') {
    $('#welcome').classList.remove('is-visible');
    $('#application').classList.add('is-visible');
    renderState();
    setPage(page);
  }

  function showWelcome() {
    $('#application').classList.remove('is-visible');
    $('#welcome').classList.add('is-visible');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showReceipt(recipient, amount) {
    $('#receipt-recipient').textContent = recipient;
    $('#receipt-amount').textContent = currency(amount);
    setPage('receipt');
  }

  $$('[data-enter]').forEach((button) => button.addEventListener('click', () => showApplication()));
  $$('[data-home]').forEach((button) => button.addEventListener('click', showWelcome));
  $$('[data-reveal]').forEach((button) => button.addEventListener('click', () => setPage('prank')));
  $$('[data-page]').forEach((button) => button.addEventListener('click', () => setPage(button.dataset.page)));

  const today = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const dateLabel = $('.page-heading .eyebrow');
  if (dateLabel && dateLabel.textContent.includes('QUARTA-FEIRA')) {
    dateLabel.textContent = today.toLocaleUpperCase('pt-BR');
  }

  $('#transfer-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const recipient = $('#recipient').value;
    const amount = Number($('#amount').value);
    const submit = $('.submit-transfer');
    if (!Number.isFinite(amount) || amount <= 0 || amount > state.balance) {
      showToast(amount > state.balance ? 'O valor excede o saldo fictício disponível.' : 'Informe um valor válido para a simulação.');
      return;
    }

    submit.disabled = true;
    submit.classList.add('is-loading');
    submit.querySelector('.submit-label').textContent = 'Processando simulação';
    window.setTimeout(() => {
      state = {
        balance: Math.max(0, Math.round((state.balance - amount) * 100) / 100),
        accountNumber: state.accountNumber,
        transferCount: state.transferCount + 1,
        transfers: [{ recipient, amount, createdAt: Date.now() }, ...state.transfers].slice(0, 100)
      };
      saveState();
      renderState();
      submit.disabled = false;
      submit.classList.remove('is-loading');
      submit.querySelector('.submit-label').textContent = 'Simular transferência';
      $('#transfer-form').reset();
      showReceipt(recipient, amount);
    }, 1200);
  });

  function flipCard() {
    const card = $('#flip-card');
    card.classList.toggle('is-flipped');
    card.setAttribute('aria-pressed', String(card.classList.contains('is-flipped')));
  }
  $('#flip-card').addEventListener('click', flipCard);
  $('#flip-card-secondary').addEventListener('click', flipCard);

  $('#clear-data').addEventListener('click', () => {
    if (!window.confirm('Limpar as simulações fictícias salvas neste navegador?')) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
      state = defaultState();
      renderState();
      showToast('Dados locais da demonstração removidos.');
    } catch (error) {
      showToast('Não foi possível limpar os dados locais neste navegador.');
    }
  });

  renderState();
  saveState();
})();
