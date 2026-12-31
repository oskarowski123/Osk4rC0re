const fs = require('fs');
const path = require('path');
const {
  Client,
  Collection,
  REST,
  Routes,
  MessageFlags,
} = require('discord.js');
const { createTelegramService } = require('./services/telegramSync');

if (fs.existsSync(path.join(__dirname, '.env'))) {
  process.loadEnvFile('.env');
}

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID || '1587910112301940891';
const MOJE_DISCORD_ID = process.env.MOJE_DISCORD_ID;
const WYCZYSC_KOMENDY = process.env.WYCZYSC_KOMENDY === 'true';

const TG_API_ID = Number(process.env.TG_API_ID);
const TG_API_HASH = process.env.TG_API_HASH;
const TG_CHAT_ID = process.env.TG_CHAT_ID || '-1002158432610';

const PLIK_LISTY = path.join(__dirname, 'lista.txt');
const PLIK_SESJI = path.join(__dirname, 'tg_session.txt');
const INTERWAL_MS = 60 * 60 * 1000;

if (!TOKEN || !MOJE_DISCORD_ID || !TG_API_ID || !TG_API_HASH) {
  console.error('[BŁĄD] Uzupełnij DISCORD_TOKEN, MOJE_DISCORD_ID, TG_API_ID oraz TG_API_HASH w .env');
  process.exit(1);
}

// === ŁADOWANIE KOMEND Z /commands ===
const commandsCollection = new Collection();
const commandsDir = path.join(__dirname, 'commands');
const commandFiles = fs
  .readdirSync(commandsDir)
  .filter((file) => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsDir, file));
  if (!command?.data || typeof command.execute !== 'function') {
    console.warn(`[DC] Pominięto niepoprawny plik komendy: ${file}`);
    continue;
  }
  commandsCollection.set(command.data.name, command);
}

const commandsPayload = commandsCollection.map((cmd) => cmd.data.toJSON());
const rest = new REST({ version: '10' }).setToken(TOKEN);

async function synchronizujKomendy() {
  try {
    if (WYCZYSC_KOMENDY) {
      await rest.put(Routes.applicationCommands(CLIENT_ID), { body: [] });
      console.log('[DC] Wyczyszczono stare komendy globalne.');
    }

    const wynik = await rest.put(Routes.applicationCommands(CLIENT_ID), {
      body: commandsPayload,
    });
    const nazwy = wynik.map((c) => `/${c.name}`).join(', ');
    console.log(`[DC] Zsynchronizowano komendy (${wynik.length}): ${nazwy}`);
  } catch (err) {
    console.error('[DC] Błąd synchronizacji komend:', err);
  }
}

// === SERWIS TELEGRAMA ===
const telegramService = createTelegramService({
  apiId: TG_API_ID,
  apiHash: TG_API_HASH,
  chatId: TG_CHAT_ID,
  sessionPath: PLIK_SESJI,
  listPath: PLIK_LISTY,
  intervalMs: INTERWAL_MS,
});

// === KLIENT DISCORDA ===
const client = new Client({ intents: [] });

client.once('clientReady', async () => {
  console.log(`[DC] Zalogowano jako ${client.user.tag}.`);
  await synchronizujKomendy();
  await telegramService.uruchomTelegrama();
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.user.id !== MOJE_DISCORD_ID) {
    await interaction.reply({
      content: 'Nie masz dostępu do tych komend.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const command = commandsCollection.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction, {
      baseDir: __dirname,
      listPath: PLIK_LISTY,
      telegramService,
    });
  } catch (err) {
    console.error(`[DC] Błąd obsługi /${interaction.commandName}:`, err);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: 'Wystąpił błąd podczas wykonywania komendy.',
        flags: MessageFlags.Ephemeral,
      }).catch(() => {});
    }
  }
});

client.login(TOKEN);