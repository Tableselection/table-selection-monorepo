const axios = require("axios");

// ═══════════════════════════════════════════════════════════
// TELEGRAM BOT — Integração via Webhook
// ═══════════════════════════════════════════════════════════

const TELEGRAM_API = "https://api.telegram.org/bot";

/**
 * Configura o webhook do Telegram Bot
 * @param {string} webhookUrl - URL pública (ex: https://xxx.ngrok.io/webhook/telegram)
 */
async function configurarWebhook(webhookUrl) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.log("⚠️ [TELEGRAM] TELEGRAM_BOT_TOKEN não configurado. Bot desativado.");
    return false;
  }

  try {
    const res = await axios.post(`${TELEGRAM_API}${token}/setWebhook`, {
      url: webhookUrl,
      allowed_updates: ["message"],
    });
    console.log(`✅ [TELEGRAM] Webhook configurado: ${webhookUrl}`);
    return res.data.ok;
  } catch (err) {
    console.error("❌ [TELEGRAM] Erro configurando webhook:", err.response?.data || err.message);
    return false;
  }
}

/**
 * Parseia update do Telegram webhook
 * @param {Object} body - Body do request POST
 * @returns {Object|null} - { chatId, message, name, username, type }
 */
function parsearUpdate(body) {
  try {
    const msg = body.message;
    if (!msg) return null;

    const chat = msg.chat;
    const from = msg.from;

    // Determinar tipo
    let type = "text";
    let messageText = msg.text;

    let fileId = null;

    if (msg.photo) {
      type = "image";
      messageText = msg.caption || "[IMAGEM]";
      // Pegar a maior resolução (último item do array)
      fileId = msg.photo[msg.photo.length - 1].file_id;
    } else if (msg.document && msg.document.mime_type && msg.document.mime_type.startsWith('image/')) {
      type = "image";
      messageText = msg.caption || "[IMAGEM]";
      fileId = msg.document.file_id;
    } else if (msg.voice) {
      type = "audio";
      messageText = "[ÁUDIO]";
      fileId = msg.voice.file_id;
    } else if (msg.audio) {
      type = "audio";
      messageText = "[ÁUDIO]";
      fileId = msg.audio.file_id;
    } else if (msg.sticker) {
      type = "sticker";
      messageText = "[STICKER]";
      if (msg.sticker.thumbnail) fileId = msg.sticker.thumbnail.file_id;
    }

    if (!messageText) return null;

    return {
      chatId: chat.id,
      phone: `tg_${chat.id}`,
      message: messageText,
      name: from.first_name + (from.last_name ? ` ${from.last_name}` : ""),
      username: from.username || null,
      type: type,
      isGroup: chat.type === "group" || chat.type === "supergroup",
      canal: "telegram",
      fileId: fileId,
    };
  } catch (err) {
    console.error("❌ [TELEGRAM] Erro parseando update:", err.message);
    return null;
  }
}

/**
 * Envia mensagem de texto via Telegram Bot API
 * @param {number} chatId - ID do chat
 * @param {string} texto - Texto da mensagem
 */
async function enviarMensagem(chatId, texto) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;

  try {
    const res = await axios.post(`${TELEGRAM_API}${token}/sendMessage`, {
      chat_id: chatId,
      text: texto,
      parse_mode: "Markdown",
    });
    return res.data;
  } catch (err) {
    // Se markdown falhar, tentar sem parse_mode
    try {
      const res = await axios.post(`${TELEGRAM_API}${token}/sendMessage`, {
        chat_id: chatId,
        text: texto,
      });
      return res.data;
    } catch (err2) {
      console.error("❌ [TELEGRAM] Erro enviando mensagem:", err2.response?.data || err2.message);
      return null;
    }
  }
}

/**
 * Envia "typing" indicator
 */
async function enviarTyping(chatId) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return;
  try {
    await axios.post(`${TELEGRAM_API}${token}/sendChatAction`, {
      chat_id: chatId,
      action: "typing",
    });
  } catch (_) { /* ignorar erros de typing */ }
}

/**
 * Envia resposta humanizada (múltiplas mensagens com delay)
 * TELEGRAM: Máximo 3 blocos, cada bloco max 2 frases
 */
async function enviarRespostaHumanizada(chatId, resposta) {
  let partes = resposta.split('|||').map(p => p.trim()).filter(Boolean);

  if (partes.length <= 1) {
    await enviarMensagem(chatId, resposta.replace(/\|\|\|/g, '').trim());
    return;
  }

  // LIMITE TELEGRAM: Máximo 3 blocos
  const MAX_BLOCOS = 3;
  if (partes.length > MAX_BLOCOS) {
    // Juntar extras no último bloco
    const primeiros = partes.slice(0, MAX_BLOCOS - 1);
    const restante = partes.slice(MAX_BLOCOS - 1).join(' ');
    primeiros.push(restante);
    partes = primeiros;
  }

  // Limitar cada bloco a max 2 frases
  partes = partes.map(p => {
    const frases = p.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (frases.length > 2) {
      return frases.slice(0, 2).join(' ');
    }
    return p;
  });

  console.log(`✈️ Enviando ${partes.length} msgs humanizadas no Telegram`);
  for (let i = 0; i < partes.length; i++) {
    if (i > 0) {
      await enviarTyping(chatId);
      const delay = 1000 + Math.random() * 2000;
      await new Promise(r => setTimeout(r, delay));
    }
    await enviarMensagem(chatId, partes[i]);
  }
}

/**
 * Baixa arquivo de mídia do Telegram (áudio, imagem, etc)
 * @param {string} fileId - file_id do Telegram
 * @returns {Promise<{buffer: Buffer, mimeType: string}|null>}
 */
async function baixarMedia(fileId) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !fileId) return null;

  try {
    // Step 1: Get file path
    const fileInfo = await axios.get(`${TELEGRAM_API}${token}/getFile`, {
      params: { file_id: fileId }
    });

    const filePath = fileInfo.data?.result?.file_path;
    if (!filePath) {
      console.error("❌ [TELEGRAM] baixarMedia: file_path não retornado");
      return null;
    }

    // Determinar mimeType pelo file_path
    let mimeType = 'application/octet-stream';
    if (filePath.endsWith('.ogg') || filePath.endsWith('.oga')) mimeType = 'audio/ogg';
    else if (filePath.endsWith('.mp3')) mimeType = 'audio/mpeg';
    else if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) mimeType = 'image/jpeg';
    else if (filePath.endsWith('.png')) mimeType = 'image/png';
    else if (filePath.endsWith('.webp')) mimeType = 'image/webp';

    // Step 2: Download binary
    const fileUrl = `https://api.telegram.org/file/bot${token}/${filePath}`;
    const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });

    const buffer = Buffer.from(response.data);
    console.log(`✅ [TELEGRAM] Mídia baixada: ${mimeType} (${buffer.byteLength} bytes)`);
    return { buffer, mimeType };
  } catch (err) {
    console.error("❌ [TELEGRAM] Erro baixando mídia:", err.response?.data || err.message);
    return null;
  }
}

/**
 * Envia foto via Telegram Bot API
 * @param {number} chatId - ID do chat
 * @param {string} photoUrl - URL da foto
 * @param {string} caption - Legenda opcional
 */
async function enviarFoto(chatId, photoUrl, caption = '') {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;

  try {
    const res = await axios.post(`${TELEGRAM_API}${token}/sendPhoto`, {
      chat_id: chatId,
      photo: photoUrl,
      caption: caption || undefined,
    });
    return res.data;
  } catch (err) {
    console.error("❌ [TELEGRAM] Erro enviando foto:", err.response?.data || err.message);
    return null;
  }
}

module.exports = {
  configurarWebhook,
  parsearUpdate,
  enviarMensagem,
  enviarTyping,
  enviarRespostaHumanizada,
  baixarMedia,
  enviarFoto,
};
