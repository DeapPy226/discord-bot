const { Client, GatewayIntentBits } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, getVoiceConnection } = require('@discordjs/voice');
const path = require('path');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
  ]
});

const SOUND_FILE = path.join(__dirname, 'john-pork-is-calling.mp3');
const TARGET_CHANNEL_ID = '1505385657521143858';

client.on('voiceStateUpdate', async (oldState, newState) => {
  const isBot = newState.member?.user.bot || oldState.member?.user.bot;
  if (isBot) return;

  const guildId = newState.guild.id;
  const existingConnection = getVoiceConnection(guildId);

  if (newState.channelId === TARGET_CHANNEL_ID && oldState.channelId !== TARGET_CHANNEL_ID) {
    const channel = newState.channel;

    const connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: channel.guild.id,
      adapterCreator: channel.guild.voiceAdapterCreator,
    });

    const player = createAudioPlayer();
    connection.subscribe(player);

    const playSound = () => {
      const resource = createAudioResource(SOUND_FILE);
      player.play(resource);
    };

    playSound();

    player.on(AudioPlayerStatus.Idle, () => {
      const members = channel.members.filter(m => !m.user.bot);
      if (members.size === 0) {
        connection.destroy();
      } else {
        playSound();
      }
    });
  }

  if (oldState.channelId === TARGET_CHANNEL_ID) {
    const channel = oldState.channel;
    if (channel) {
      const humans = channel.members.filter(m => !m.user.bot);
      if (humans.size === 0 && existingConnection) {
        existingConnection.destroy();
      }
    }
  }
});

client.login('dein_token');