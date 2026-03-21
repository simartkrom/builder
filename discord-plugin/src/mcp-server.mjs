#!/usr/bin/env node

/**
 * Discord Bot MCP Server for Claude Code
 * Provides tools to interact with Discord through the Model Context Protocol
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Client, GatewayIntentBits, Events } from "discord.js";

const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const DEFAULT_CHANNEL_ID = process.env.DISCORD_CHANNEL_ID || "";

if (!DISCORD_BOT_TOKEN) {
  console.error("DISCORD_BOT_TOKEN environment variable is required");
  process.exit(1);
}

// Discord client setup
const discordClient = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

let isReady = false;

discordClient.once(Events.ClientReady, (client) => {
  isReady = true;
  console.error(`Discord bot logged in as ${client.user.tag}`);
});

discordClient.login(DISCORD_BOT_TOKEN).catch((err) => {
  console.error("Failed to login to Discord:", err.message);
});

// MCP Server setup
const server = new Server(
  { name: "discord-bot", version: "0.0.1" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "discord_send_message",
      description: "Send a message to a Discord channel",
      inputSchema: {
        type: "object",
        properties: {
          channel_id: {
            type: "string",
            description: "Discord channel ID (uses default if not specified)",
          },
          message: {
            type: "string",
            description: "Message content to send",
          },
        },
        required: ["message"],
      },
    },
    {
      name: "discord_read_messages",
      description: "Read recent messages from a Discord channel",
      inputSchema: {
        type: "object",
        properties: {
          channel_id: {
            type: "string",
            description: "Discord channel ID (uses default if not specified)",
          },
          limit: {
            type: "number",
            description: "Number of messages to fetch (default: 10, max: 50)",
          },
        },
      },
    },
    {
      name: "discord_list_channels",
      description: "List available text channels in connected servers",
      inputSchema: {
        type: "object",
        properties: {
          guild_id: {
            type: "string",
            description: "Server/guild ID (lists all servers if not specified)",
          },
        },
      },
    },
    {
      name: "discord_status",
      description: "Check Discord bot connection status",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (!isReady && name !== "discord_status") {
    return {
      content: [
        {
          type: "text",
          text: "Discord bot is not connected yet. Please wait or check your bot token.",
        },
      ],
      isError: true,
    };
  }

  switch (name) {
    case "discord_send_message": {
      const channelId = args.channel_id || DEFAULT_CHANNEL_ID;
      if (!channelId) {
        return {
          content: [
            { type: "text", text: "No channel_id provided and no default channel configured." },
          ],
          isError: true,
        };
      }
      const channel = await discordClient.channels.fetch(channelId);
      if (!channel || !channel.isTextBased()) {
        return {
          content: [{ type: "text", text: `Channel ${channelId} not found or not a text channel.` }],
          isError: true,
        };
      }
      const sent = await channel.send(args.message);
      return {
        content: [
          {
            type: "text",
            text: `Message sent to #${channel.name} (${channelId}): "${sent.content}"`,
          },
        ],
      };
    }

    case "discord_read_messages": {
      const channelId = args.channel_id || DEFAULT_CHANNEL_ID;
      if (!channelId) {
        return {
          content: [
            { type: "text", text: "No channel_id provided and no default channel configured." },
          ],
          isError: true,
        };
      }
      const channel = await discordClient.channels.fetch(channelId);
      if (!channel || !channel.isTextBased()) {
        return {
          content: [{ type: "text", text: `Channel ${channelId} not found or not a text channel.` }],
          isError: true,
        };
      }
      const limit = Math.min(args.limit || 10, 50);
      const messages = await channel.messages.fetch({ limit });
      const formatted = messages
        .reverse()
        .map(
          (msg) =>
            `[${msg.createdAt.toISOString()}] ${msg.author.displayName || msg.author.username}: ${msg.content}`
        )
        .join("\n");
      return {
        content: [
          {
            type: "text",
            text: `Recent ${messages.size} messages from #${channel.name}:\n\n${formatted}`,
          },
        ],
      };
    }

    case "discord_list_channels": {
      const guilds = args.guild_id
        ? [await discordClient.guilds.fetch(args.guild_id)]
        : [...discordClient.guilds.cache.values()];

      const result = [];
      for (const guild of guilds) {
        const fullGuild = await guild.fetch();
        const channels = await fullGuild.channels.fetch();
        const textChannels = channels
          .filter((ch) => ch && ch.isTextBased() && !ch.isThread())
          .map((ch) => `  #${ch.name} (${ch.id})`)
          .join("\n");
        result.push(`Server: ${fullGuild.name} (${fullGuild.id})\n${textChannels}`);
      }
      return {
        content: [{ type: "text", text: result.join("\n\n") || "No servers found." }],
      };
    }

    case "discord_status": {
      if (!isReady) {
        return {
          content: [
            {
              type: "text",
              text: "Discord bot is NOT connected. Check your DISCORD_BOT_TOKEN.",
            },
          ],
        };
      }
      const user = discordClient.user;
      const guilds = discordClient.guilds.cache;
      return {
        content: [
          {
            type: "text",
            text: [
              `Status: Connected`,
              `Bot: ${user.tag} (${user.id})`,
              `Servers: ${guilds.size}`,
              ...guilds.map((g) => `  - ${g.name} (${g.id})`),
              `Default Channel: ${DEFAULT_CHANNEL_ID || "not set"}`,
            ].join("\n"),
          },
        ],
      };
    }

    default:
      return {
        content: [{ type: "text", text: `Unknown tool: ${name}` }],
        isError: true,
      };
  }
});

// Start the MCP server
const transport = new StdioServerTransport();
await server.connect(transport);
