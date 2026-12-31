const fs = require('fs');
const path = require('path');
const input = require('input');
const { TelegramClient } = require('telegram');
const { StringSession } = require('telegram/sessions');

function createTelegramService({ apiId, apiHash, chatId, sessionPath, listPath, intervalMs }) {
  const zapisanaSesja = fs.existsSync(sessionPath)
    ? fs.readFileSync(sessionPath, 'utf8').trim()
    : '';

  const tgClient = new TelegramClient(new StringSession(zapisanaSesja), apiId, apiHash, {
    connectionRetries: 5,
  });

  let started = false;

  async function aktualizujListeZTelegrama() {
    try {
      const wiadomosci = await tgClient.getMessages(chatId, { limit: 10 });
      if (!wiadomosci || wiadomosci.length === 0) return;

      const posortowane = wiadomosci.reverse();

      let indeksStartu = -1;
      for (let i = posortowane.length - 1; i >= 0; i--) {
        const tekst = posortowane[i].message || '';
        if (tekst.toUpperCase().includes('AKTUALIZACJA LISTY')) {
          indeksStartu = i;
          break;
        }
      }

      const czesciListy = (
        indeksStartu !== -1 ? posortowane.slice(indeksStartu) : posortowane.slice(-3)
      )
        .map((w) => (w.message || '').trim())
        .filter((tekst) => tekst.length > 0);

      if (czesciListy.length === 0) return;

      const pelnaLista = czesciListy.join('\n\n');
      fs.writeFileSync(listPath, pelnaLista, 'utf8');
      console.log(`[TG] Zaktualizowano lista.txt (${czesciListy.length} części).`);
    } catch (err) {
      console.error('[TG] Błąd odczytu:', err.message);
    }
  }

  async function uruchomTelegrama() {
    if (started) return;
    started = true;

    await tgClient.start({
      phoneNumber: async () => await input.text('Podaj numer telefonu: '),
      password: async () => await input.text('Podaj hasło 2FA (jeśli masz): '),
      phoneCode: async () => await input.text('Podaj kod logowania z Telegrama: '),
      onError: (err) => console.error('[TG]', err),
    });

    fs.writeFileSync(sessionPath, tgClient.session.save(), 'utf8');
    console.log('[TG] Połączono z Telegramem.');

    await aktualizujListeZTelegrama();
    setInterval(aktualizujListeZTelegrama, intervalMs);
  }

  return {
    uruchomTelegrama,
    aktualizujListeZTelegrama,
  };
}

module.exports = { createTelegramService };