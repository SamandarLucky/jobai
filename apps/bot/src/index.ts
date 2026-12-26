import dotenv from 'dotenv';
import { Bot } from 'grammy';
import { join } from 'node:path';

import { JobAnalysis } from '@job-offer-ai/shared';

const botWorkspacePath = join('apps', 'bot');
const botEnvPath = process.cwd().endsWith(botWorkspacePath)
  ? '.env'
  : join(botWorkspacePath, '.env');
dotenv.config({ path: botEnvPath });

const token = process.env.TELEGRAM_BOT_TOKEN;
const apiKey = process.env.BOT_API_KEY;
const apiBaseUrl = process.env.API_BASE_URL ?? 'http://localhost:3000';

if (!token) {
  throw new Error('TELEGRAM_BOT_TOKEN is missing');
}
if (!apiKey) {
  throw new Error('BOT_API_KEY is missing');
}

const bot = new Bot(token);

bot.command('start', async (ctx) => {
  await ctx.reply(
    'Send me the text of a job offer and I will summarize it, highlight risks, and suggest questions to ask.',
  );
});

bot.command('help', async (ctx) => {
  await ctx.reply(
    'Paste a job description here to get an AI analysis. Do not send private or sensitive personal information.',
  );
});

bot.on('message:text', async (ctx) => {
  const description = ctx.message.text.trim();
  if (!description || description.startsWith('/')) return;

  if (description.length < 20 || description.length > 30_000) {
    await ctx.reply('Please send a job description between 20 and 30,000 characters.');
    return;
  }

  await ctx.reply('Analyzing this job offer…');

  try {
    const response = await fetch(`${apiBaseUrl}/job-offers/telegram/analyze`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-bot-api-key': apiKey,
      },
      body: JSON.stringify({ description }),
      signal: AbortSignal.timeout(60_000),
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const analysis = (await response.json()) as JobAnalysis;
    await ctx.reply(formatAnalysis(analysis));
  } catch (error: unknown) {
    console.error('Telegram analysis request failed');
    await ctx.reply(
      'I could not analyze that offer right now. Please try again in a little while.',
    );
  }
});

bot.catch((error) => {
  console.error('Telegram bot update failed');
});

function formatAnalysis(analysis: JobAnalysis): string {
  const sections = [
    `Job offer score: ${analysis.score}/100`,
    `Summary\n${analysis.summary}`,
    `Responsibilities\n${formatItems(analysis.responsibilities)}`,
    `Requirements\n${formatItems(analysis.requirements)}`,
    `Potential risks\n${formatItems(analysis.risks)}`,
    `Questions and recommendations\n${formatItems(analysis.recommendations)}`,
  ];
  const text = sections.join('\n\n');
  return text.length > 3900 ? `${text.slice(0, 3880)}…` : text;
}

function formatItems(items: string[]): string {
  return items.length ? items.map((item) => `• ${item}`).join('\n') : 'None identified';
}

void bot.start().then(
  () => console.log('Telegram bot is running'),
  () => {
    console.error('Telegram bot failed to start');
    process.exitCode = 1;
  },
);

process.once('SIGINT', () => bot.stop());
process.once('SIGTERM', () => bot.stop());
