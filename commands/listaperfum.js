const fs = require('fs');
const {
  SlashCommandBuilder,
  ApplicationIntegrationType,
  InteractionContextType,
  MessageFlags,
} = require('discord.js');

const data = new SlashCommandBuilder()
  .setName('listaperfum')
  .setDescription('Wysyła aktualny plik lista.txt')
  .setIntegrationTypes([ApplicationIntegrationType.UserInstall])
  .setContexts([
    InteractionContextType.BotDM,
    InteractionContextType.PrivateChannel,
    InteractionContextType.Guild,
  ]);

async function execute(interaction, { listPath }) {
  if (!fs.existsSync(listPath)) {
    await interaction.reply({
      content: 'Brak pliku lista.txt.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  await interaction.reply({
    files: [{ attachment: listPath, name: 'lista.txt' }],
  });
}

module.exports = { data, execute };