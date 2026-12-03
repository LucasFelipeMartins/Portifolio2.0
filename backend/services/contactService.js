const { getTransporter } = require('../utils/emailClient');
const config = require('../config/env');
const { sanitizeString, sanitizeEmail } = require('../utils/security');
const messageService = require('./messageService');
const { ensureDatabase, DATABASE_UNAVAILABLE_MESSAGE } = require('../config/database');

// Sem banco, desiste logo de salvar (o e-mail segue sozinho) em vez de esperar 10 s.
const saveWhenDatabaseReady = async (data) => {
    if (!(await ensureDatabase())) throw new Error(DATABASE_UNAVAILABLE_MESSAGE);
    return messageService.saveMessage(data);
};

const buildValidationError = (message) => {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
};

const sendEmail = async ({ safeName, safeEmail, safeMessage, context }) => {
    const transporter = getTransporter();
    const recipient = config.email.recipient;
    const sender = config.email.from || config.email.user;

    if (!recipient) {
        throw new Error('Destinatário do formulário não configurado.');
    }

    const metadata = [];
    if (context.ip) {
        metadata.push(`IP: ${context.ip}`);
    }
    if (context.userAgent) {
        metadata.push(`User-Agent: ${sanitizeString(context.userAgent, { maxLength: 256 })}`);
    }

    const metadataBlock = metadata.length ? `\n---\n${metadata.join('\n')}` : '';
    const metadataHtml = metadata.length
        ? `<hr><pre style="font-family:monospace;white-space:pre-wrap;">${metadata.join('\n')}</pre>`
        : '';

    const textBody = `Nome: ${safeName}\nEmail: ${safeEmail}\n\nMensagem:\n${safeMessage}${metadataBlock}`;
    const htmlBody = `
        <p><strong>Nome:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Mensagem:</strong><br>${safeMessage.replace(/\n/g, '<br>')}</p>
        ${metadataHtml}
    `;

    console.info('📨 Enviando e-mail de contato', { to: recipient, replyTo: safeEmail });
    await transporter.sendMail({
        from: sender,
        to: recipient,
        replyTo: safeEmail,
        subject: `[Portfólio] Nova mensagem de ${safeName}`,
        text: textBody,
        html: htmlBody,
        headers: {
            'X-Contact-IP': context.ip || 'n/a',
            'X-Contact-UA': context.userAgent ? sanitizeString(context.userAgent, { maxLength: 256 }) : 'n/a'
        }
    });
    console.info('✅ E-mail de contato enviado com sucesso');
};

/**
 * A mensagem é guardada no banco (caixa de entrada do painel /admin) e enviada
 * por e-mail ao mesmo tempo. Basta um dos dois dar certo para ela não se
 * perder; só quando os dois falham quem escreveu recebe erro.
 */
const sendContactMessage = async ({ name, email, message, context = {} }) => {
    const safeName = sanitizeString(name, { maxLength: 80 });
    const safeEmail = sanitizeEmail(email);
    const safeMessage = sanitizeString(message, { maxLength: 2000, allowNewLines: true });

    if (!safeName) {
        throw buildValidationError('Nome é obrigatório.');
    }

    if (!safeMessage) {
        throw buildValidationError('Mensagem é obrigatória.');
    }

    const [saved, mailed] = await Promise.allSettled([
        saveWhenDatabaseReady({ name: safeName, email: safeEmail, message: safeMessage }),
        sendEmail({ safeName, safeEmail, safeMessage, context })
    ]);

    if (saved.status === 'rejected') {
        console.error('❌ Falha ao salvar a mensagem de contato no banco:', saved.reason?.message);
    }
    if (mailed.status === 'rejected') {
        console.error('❌ Falha ao enviar e-mail de contato:', {
            message: mailed.reason?.message,
            stack: mailed.reason?.stack
        });
    }

    if (saved.status === 'rejected' && mailed.status === 'rejected') {
        const error = new Error('Não foi possível enviar sua mensagem agora. Tente novamente em instantes.');
        error.statusCode = 503;
        error.cause = mailed.reason;
        throw error;
    }
};

module.exports = {
    sendContactMessage
};
