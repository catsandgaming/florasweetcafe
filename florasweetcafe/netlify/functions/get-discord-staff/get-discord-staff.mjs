
import fetch from 'node-fetch';

const DISCORD_GUILD_ID = 'YOUR_DISCORD_SERVER_ID'; // Replace with your server's ID
const STAFF_ROLE_IDS = [
  "1426875987068588102",
  "1426876102525063290",
  "1427352734138503249",
];

export default async function handler(event, context) {
  try {
    const token = process.env.DISCORD_BOT_TOKEN;
    if (!token) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Discord bot token not set in environment variables' }),
      };
    }

    // Fetch all members of the guild (Discord API v10 requires "guild.members" intent)
    const response = await fetch(`https://discord.com/api/v10/guilds/${DISCORD_GUILD_ID}/members?limit=1000`, {
      headers: {
        Authorization: `Bot ${token}`,
      },
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('Discord API error:', text);
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: 'Failed to fetch members from Discord' }),
      };
    }

    const members = await response.json();

    // Filter only members who have the staff roles
    const staffMembers = members
      .filter(member => member.roles.some(role => STAFF_ROLE_IDS.includes(role)))
      .map(member => ({
        userId: member.user.id,
        username: member.user.username,
        avatarUrl: member.user.avatar
          ? `https://cdn.discordapp.com/avatars/${member.user.id}/${member.user.avatar}.png`
          : 'https://via.placeholder.com/150',
        roles: member.roles,
      }));

    return {
      statusCode: 200,
      body: JSON.stringify(staffMembers),
    };

  } catch (error) {
    console.error('Error in get-discord-staff:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal Server Error' }),
    };
  }
}
