const axios = require("axios");
const config = require("../config");

// ═══════════════════════════════════════════════════════════
// INTERFACE UNIFICADA — Suporta múltiplos provedores
// ═══════════════════════════════════════════════════════════

async function enviarMensagem(phone, texto) {
  const provider = config.whatsapp.provider;
  console.log(`📤 Enviando para ${phone} via ${provider}`);

  try {
    switch (provider) {
      case "notificado":
        return await enviarNotificado(phone, texto);
      case "zapi":
        return await enviarZAPI(phone, texto);
      case "evolution":
        return await enviarEvolution(phone, texto);
      case "cloud_api":
        return await enviarCloudApi(phone, texto);
      default:
        throw new Error(`Provedor WhatsApp não suportado: ${provider}`);
    }
  } catch (error) {
    console.error(`❌ Erro ao enviar mensagem (${provider}):`, error.message);
    throw error;
  }
}

// ─── NOTIFICADO ──────────────────────────────────────────

async function enviarNotificado(phone, texto) {
  const { token, instance, apiUrl } = config.whatsapp.notificado;

  const response = await axios.post(
    `${apiUrl}/messages/send`,
    {
      instance,
      to: phone,
      type: "text",
      text: texto,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}

// ─── Z-API ───────────────────────────────────────────────

async function enviarZAPI(phone, texto) {
  const { instanceId, token, securityToken, apiUrl } = config.whatsapp.zapi;

  // Formatar número (Z-API usa formato com @c.us)
  const formattedPhone = phone.replace(/\D/g, "");

  const response = await axios.post(
    `${apiUrl}/instances/${instanceId}/token/${token}/send-text`,
    {
      phone: formattedPhone,
      message: texto,
    },
    {
      headers: {
        "Content-Type": "application/json",
        "Client-Token": securityToken,
      },
    }
  );

  return response.data;
}

// ─── EVOLUTION API ───────────────────────────────────────

async function enviarEvolution(phone, texto) {
  const { apiUrl, apiKey, instance } = config.whatsapp.evolution;

  const formattedPhone = phone.replace(/\D/g, "");

  const response = await axios.post(
    `${apiUrl}/message/sendText/${instance}`,
    {
      number: formattedPhone,
      textMessage: { text: texto },
      options: { delay: 1200, presence: "composing" }
    },
    {
      headers: {
        apikey: apiKey,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}

// ─── WHATSAPP CLOUD API (Meta) ──────────────────────────

async function enviarCloudApi(phone, texto) {
  const { phoneNumberId, accessToken, apiVersion } = config.whatsapp.cloudApi;

  const formattedPhone = phone.replace(/\D/g, "");

  const response = await axios.post(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      messaging_product: "whatsapp",
      to: formattedPhone,
      type: "text",
      text: { body: texto },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}

// ─── BAIXAR MÍDIA ─────────────────────────────────────────
// Baixa o arquivo de áudio/imagem da mensagem
async function baixarMedia(parsedMessage) {
  const provider = config.whatsapp.provider;

  if (provider === "evolution") {
    // Evolution geralmente manda o base64 direto se configurado, ou precisamos buscar.
    // Vamos assumir que a Evolution está configurada para não enviar base64 no webhook (padrão)
    // para não pesar, então precisamos buscar pelo ID da mensagem.

    // IMPORTANTE: O objeto parsedMessage precisa ter o ID da mensagem original e o remoteJid
    if (!parsedMessage.originalId) {
      console.error("❌ baixarMedia: ID da mensagem original não encontrado");
      return null;
    }

    try {
      const { apiUrl, apiKey, instance } = config.whatsapp.evolution;

      console.log(`📥 Baixando mídia ID: ${parsedMessage.originalId}...`);

      // Endpoint para buscar base64 da mensagem
      // Tenta o endpoint novo da v1.6+ (/chat/getBase64FromMediaMessage)
      // Se falhar, poderíamos tentar o antigo, mas o erro 404 sugere que o antigo não existe.
      const response = await axios.post(
        `${apiUrl}/chat/getBase64FromMediaMessage/${instance}`,
        {
          message: {
            key: {
              id: parsedMessage.originalId,
              fromMe: false,
              remoteJid: parsedMessage.remoteJid || (parsedMessage.phone + "@s.whatsapp.net")
            }
          },
          convertToMp4: false
        },
        {
          headers: { apikey: apiKey }
        }
      );

      const base64 = response.data?.base64;
      if (base64) {
        return Buffer.from(base64, 'base64');
      }

      console.error("❌ baixarMedia: Base64 não retornado pela API");
      return null;
    } catch (error) {
      console.error("❌ Erro ao baixar mídia Evolution:", error.response?.data || error.message);
      return null;
    }
  }

  // ─── CLOUD API (Meta) — Download via Graph API ─────────
  if (provider === "cloud_api") {
    if (!parsedMessage.mediaId) {
      console.error("❌ baixarMedia Cloud API: mediaId não encontrado");
      return null;
    }
    try {
      const { accessToken, apiVersion } = config.whatsapp.cloudApi;
      console.log(`📥 Baixando mídia Cloud API ID: ${parsedMessage.mediaId}...`);

      // Step 1: Get media URL
      const mediaInfo = await axios.get(
        `https://graph.facebook.com/${apiVersion}/${parsedMessage.mediaId}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const mediaUrl = mediaInfo.data.url;
      const mimeType = mediaInfo.data.mime_type || 'application/octet-stream';

      // Step 2: Download binary
      const mediaResponse = await axios.get(mediaUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
        responseType: 'arraybuffer'
      });

      console.log(`✅ Mídia baixada: ${mimeType} (${mediaResponse.data.byteLength} bytes)`);
      return { buffer: Buffer.from(mediaResponse.data), mimeType };
    } catch (error) {
      console.error("❌ Erro ao baixar mídia Cloud API:", error.response?.data || error.message);
      return null;
    }
  }

  return null;
}

// ─── PARSEAR WEBHOOK ─────────────────────────────────────
// Cada provedor envia webhooks em formato diferente.
// Esta função normaliza para { phone, message, name, type }

function parsearWebhook(provider, body) {
  try {
    switch (provider) {
      case "notificado":
        return {
          phone: body.from || body.sender,
          message: body.text || body.body || body.message?.text,
          name: body.pushName || body.senderName || null,
          type: body.type || "text",
          isGroup: body.isGroup || false,
        };

      case "zapi":
        return {
          phone: body.phone,
          message: body.text?.message || body.text,
          name: body.senderName || null,
          type: body.isGroup ? "group" : "text",
          isGroup: body.isGroup || false,
        };

      case "evolution":
        const data = body.data || body;
        const key = data.key || {};
        const msg = data.message || {};

        // Identificar tipo
        let type = "text";
        let messageContent = msg.conversation || msg.extendedTextMessage?.text;

        if (msg.audioMessage) {
          type = "audio";
          messageContent = "[ÁUDIO]";
        } else if (msg.imageMessage) {
          type = "image";
          messageContent = msg.imageMessage.caption || "[IMAGEM]";
        }

        return {
          phone: key.remoteJid?.replace("@s.whatsapp.net", "") || null,
          message: messageContent,
          name: data.pushName || null,
          type: type,
          isGroup: key.remoteJid?.includes("@g.us") || false,
          originalId: key.id, // Importante para baixar a mídia depois
          remoteJid: key.remoteJid // Importante para identificar o chat corretamente na API
        };

      case "cloud_api": {
        // Meta envia webhooks de status (delivery receipts) — ignorar
        const entry = body.entry?.[0];
        const changes = entry?.changes?.[0];
        const value = changes?.value;

        // Ignorar status updates (não são mensagens)
        if (value?.statuses) {
          console.log('📱 [WHATSAPP] Status update recebido (ignorando)');
          return null;
        }

        // Ignorar webhooks que não contêm mensagens
        if (!value?.messages || value.messages.length === 0) {
          console.log('⚠️ [WHATSAPP] Webhook sem mensagens');
          return null;
        }

        const message = value.messages[0];
        const contact = value.contacts?.[0];

        // Determinar tipo e conteúdo da mensagem
        let msgType = message.type || "unknown";
        let msgContent = message.text?.body || message.image?.caption || null;

        // Para áudio, definir placeholder para não ser descartado
        if (msgType === "audio") {
          msgContent = msgContent || "[ÁUDIO]";
        }
        // Para imagem sem caption
        if (msgType === "image") {
          msgContent = msgContent || "[IMAGEM]";
        }

        return {
          phone: message.from,
          message: msgContent,
          name: contact?.profile?.name || message.from,
          type: msgType === "text" ? "text"
            : msgType === "image" ? "image"
            : msgType === "audio" ? "audio"
            : msgType,
          isGroup: false,
          mediaId: message.image?.id || message.audio?.id || message.video?.id || null,
        };
      }

      default:
        console.warn(`⚠️  Provedor desconhecido: ${provider}`);
        return null;
    }
  } catch (error) {
    console.error("❌ Erro ao parsear webhook:", error.message);
    return null;
  }
}

// ─── ENVIAR TEMPLATE (Meta Cloud API) ─────────────────────
// Necessário para iniciar conversa fora da janela de 24h
async function enviarTemplate(numero, templateName = 'hello_world') {
  try {
    const phoneId = config.whatsapp.cloudApi.phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID || process.env.WHATSAPP_PHONE_ID;
    const token = config.whatsapp.cloudApi.accessToken || process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN;
    const apiVersion = config.whatsapp.cloudApi.apiVersion || process.env.WHATSAPP_API_VERSION || 'v22.0';

    const formattedPhone = numero.replace(/\D/g, "");

    const response = await axios.post(
      `https://graph.facebook.com/${apiVersion}/${phoneId}/messages`,
      {
        messaging_product: 'whatsapp',
        to: formattedPhone,
        type: 'template',
        template: {
          name: templateName,
          language: { code: 'en_US' }
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log(`✅ [WHATSAPP] Template "${templateName}" enviado para ${formattedPhone}`);
    return response.data;
  } catch (err) {
    console.error(`❌ [WHATSAPP] Erro ao enviar template:`, err.response?.data || err.message);
    throw err;
  }
}

module.exports = {
  enviarMensagem,
  parsearWebhook,
  baixarMedia,
  enviarTemplate
};
