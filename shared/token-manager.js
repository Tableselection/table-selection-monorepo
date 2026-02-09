const axios = require("axios");
const fs = require("fs");
const path = require("path");

// ═══════════════════════════════════════════════════════════
// TOKEN MANAGER — Gerencia validade dos tokens WhatsApp
// ═══════════════════════════════════════════════════════════

const ENV_PATH = path.join(__dirname, "..", ".env");

/**
 * Verifica se o token do WhatsApp está válido
 * @returns {Object} { valid: boolean, name?: string, error?: string, expiresIn?: number }
 */
async function verificarToken() {
  const token = process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN;
  if (!token) {
    return { valid: false, error: "Token não configurado" };
  }

  try {
    const apiVersion = process.env.WHATSAPP_API_VERSION || "v22.0";
    const res = await axios.get(
      `https://graph.facebook.com/${apiVersion}/me?access_token=${token}`
    );
    return { valid: true, name: res.data.name || "OK" };
  } catch (err) {
    const errData = err.response?.data?.error;
    return {
      valid: false,
      error: errData?.message || err.message,
      code: errData?.code,
    };
  }
}

/**
 * Tenta renovar o token usando App ID e App Secret
 * @returns {Object} { success: boolean, token?: string, expiresIn?: number, error?: string }
 */
async function renovarToken() {
  const currentToken = process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN;
  const appId = process.env.WHATSAPP_APP_ID || process.env.META_APP_ID;
  const appSecret = process.env.WHATSAPP_APP_SECRET || process.env.META_APP_SECRET;

  if (!currentToken || !appId || !appSecret) {
    return {
      success: false,
      error: "Faltam credenciais (token, app_id ou app_secret)",
    };
  }

  try {
    const res = await axios.get(
      `https://graph.facebook.com/v22.0/oauth/access_token`, {
        params: {
          grant_type: "fb_exchange_token",
          client_id: appId,
          client_secret: appSecret,
          fb_exchange_token: currentToken,
        }
      }
    );

    const newToken = res.data.access_token;
    const expiresIn = res.data.expires_in;

    if (newToken) {
      // Atualizar process.env
      process.env.WHATSAPP_ACCESS_TOKEN = newToken;
      process.env.WHATSAPP_TOKEN = newToken;

      // Atualizar .env
      atualizarEnv("WHATSAPP_ACCESS_TOKEN", newToken);
      atualizarEnv("WHATSAPP_TOKEN", newToken);

      const diasRestantes = Math.floor(expiresIn / 86400);
      console.log(`✅ [TOKEN-MANAGER] Token renovado! Expira em ${diasRestantes} dias.`);

      return { success: true, token: newToken, expiresIn, diasRestantes };
    }

    return { success: false, error: "Resposta sem access_token" };
  } catch (err) {
    const errMsg = err.response?.data?.error?.message || err.message;
    console.error(`❌ [TOKEN-MANAGER] Erro ao renovar token:`, errMsg);
    return { success: false, error: errMsg };
  }
}

/**
 * Atualiza uma variável no arquivo .env
 */
function atualizarEnv(key, value) {
  try {
    let content = fs.readFileSync(ENV_PATH, "utf8");
    const regex = new RegExp(`^${key}=.*$`, "m");
    if (regex.test(content)) {
      content = content.replace(regex, `${key}=${value}`);
    } else {
      content += `\n${key}=${value}`;
    }
    fs.writeFileSync(ENV_PATH, content);
  } catch (err) {
    console.error(`❌ [TOKEN-MANAGER] Erro atualizando .env:`, err.message);
  }
}

/**
 * Verifica token e alerta via Telegram se estiver expirando/expirado
 * @param {Function} enviarTelegram - Função para enviar mensagem via Telegram
 */
async function verificarEAlertar(enviarTelegram) {
  const status = await verificarToken();

  if (!status.valid) {
    console.log(`⚠️ [TOKEN-MANAGER] Token inválido: ${status.error}`);

    // Tentar renovar
    const renovacao = await renovarToken();
    if (renovacao.success) {
      const msg = `🔑 *TOKEN RENOVADO AUTOMATICAMENTE*\n\n✅ Novo token ativo por ~${renovacao.diasRestantes} dias.`;
      if (enviarTelegram) {
        try { await enviarTelegram(msg); } catch (_) {}
      }
      return { status: "renovado", diasRestantes: renovacao.diasRestantes };
    }

    // Não conseguiu renovar
    const msg = `🔑 *ALERTA: Token WhatsApp EXPIRADO*\n\n❌ ${status.error}\n❌ Renovação falhou: ${renovacao.error}\n\n💡 Atualize manualmente:\n1. developers.facebook.com\n2. Gere novo token\n3. Atualize WHATSAPP_ACCESS_TOKEN no .env\n4. Reinicie o servidor`;
    if (enviarTelegram) {
      try { await enviarTelegram(msg); } catch (_) {}
    }
    return { status: "expirado", error: status.error };
  }

  console.log(`✅ [TOKEN-MANAGER] Token válido (${status.name})`);
  return { status: "valido", name: status.name };
}

module.exports = {
  verificarToken,
  renovarToken,
  verificarEAlertar,
};
