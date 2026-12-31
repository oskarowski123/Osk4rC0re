const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ApplicationIntegrationType,
  InteractionContextType,
} = require('discord.js');

const VINTED_PAYMENTS_URL = 'https://www.vinted.pl/settings/payments';

const data = new SlashCommandBuilder()
  .setName('usuniban')
  .setDescription('Wysyła embed z metodą na usunięcie karty do wypłat z zbanowanego konta')
  .setIntegrationTypes([ApplicationIntegrationType.UserInstall])
  .setContexts([
    InteractionContextType.BotDM,
    InteractionContextType.PrivateChannel,
    InteractionContextType.Guild,
  ]);

async function execute(interaction) {
  const embed = new EmbedBuilder()
    .setColor(0x00d9ff)
    .setAuthor({
      name: '◆ VINTED • PAYOUT RECOVERY',
      iconURL: interaction.client.user.displayAvatarURL(),
    })
    .setTitle('Usuwanie karty kredytowej do wypłat')
    .setURL(VINTED_PAYMENTS_URL)
    .setDescription(
      'Metoda na usunięcie karty kredytowej do wypłat z zbanowanego konta.\n' +
      '```text\n' +
      'STATUS: LOCKED / BANNED ACCOUNT\n' +
      'TARGET: vinted.pl/settings/payments\n' +
      '```\n' +
      '▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬'
    )
    .addFields(
      {
        name: '01 ▸ Wejście w ustawienia',
        value: 'Otwórz panel płatności przez przycisk poniżej (najlepiej w świeżej karcie / trybie incognito z aktywną sesją).',
        inline: false,
      },
      {
        name: '02 ▸ Odpięcie karty z wypłat',
        value: 'Wejdź w sekcję metod wypłat, wybierz przypisaną kartę kredytową i usuń ją z konta.',
        inline: false,
      },
      {
        name: '03 ▸ Gdy opcja jest zablokowana',
        value: 'Zmień przeglądarkę lub sieć (np. LTE/inny IP), a jeśli dalej blokuje — uderz do supportu z ID zgłoszenia.',
        inline: false,
      },
      {
        name: 'Link',
        value: `[https://www.vinted.pl/settings/payments](${VINTED_PAYMENTS_URL})`,
        inline: false,
      }
    )
    .setFooter({
      text: 'Osk4rC0re • User Install App',
      iconURL: interaction.user.displayAvatarURL(),
    })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setLabel('Otwórz ustawienia płatności')
      .setStyle(ButtonStyle.Link)
      .setURL(VINTED_PAYMENTS_URL)
  );

  await interaction.reply({
    embeds: [embed],
    components: [row],
  });
}

module.exports = { data, execute };