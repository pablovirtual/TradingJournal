import sgMail from '@sendgrid/mail';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=sendgrid',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key || !connectionSettings.settings.from_email)) {
    throw new Error('SendGrid not connected');
  }
  return {apiKey: connectionSettings.settings.api_key, email: connectionSettings.settings.from_email};
}

async function getUncachableSendGridClient() {
  const {apiKey, email} = await getCredentials();
  sgMail.setApiKey(apiKey);
  return {
    client: sgMail,
    fromEmail: email
  };
}

export interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export class EmailService {
  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const { client, fromEmail } = await getUncachableSendGridClient();
      
      const msg = {
        to: options.to,
        from: fromEmail,
        subject: options.subject,
        text: options.text || '',
        html: options.html || options.text || '',
      };

      await client.send(msg);
      console.log(`Email sent successfully to ${options.to}`);
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  }

  async sendPasswordResetEmail(email: string, resetToken: string, baseUrl: string): Promise<boolean> {
    const resetLink = `${baseUrl}/reset-password?token=${resetToken}`;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Restablecer Contraseña - Trading Journal</title>
      </head>
      <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
        <div style="background-color: #ffffff; border-radius: 10px; padding: 40px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0; font-size: 28px;">Trading Journal</h1>
            <p style="color: #666; margin-top: 5px;">Tu Diario de Trading Profesional</p>
          </div>
          
          <h2 style="color: #333; margin-bottom: 20px;">Restablecer Contraseña</h2>
          
          <p style="margin-bottom: 20px;">
            Hemos recibido una solicitud para restablecer la contraseña de tu cuenta. 
            Si no realizaste esta solicitud, puedes ignorar este correo.
          </p>
          
          <p style="margin-bottom: 25px;">
            Para restablecer tu contraseña, haz clic en el siguiente botón:
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" 
               style="background-color: #2563eb; color: white; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
              Restablecer Contraseña
            </a>
          </div>
          
          <p style="color: #666; font-size: 14px; margin-top: 25px;">
            Si el botón no funciona, copia y pega el siguiente enlace en tu navegador:
          </p>
          <p style="background-color: #f0f0f0; padding: 10px; border-radius: 4px; word-break: break-all; font-size: 12px;">
            ${resetLink}
          </p>
          
          <div style="border-top: 1px solid #eee; margin-top: 30px; padding-top: 20px;">
            <p style="color: #999; font-size: 12px; margin: 0;">
              <strong>Importante:</strong> Este enlace expirará en 1 hora por motivos de seguridad.
            </p>
            <p style="color: #999; font-size: 12px; margin-top: 10px;">
              Si no solicitaste restablecer tu contraseña, no es necesario que hagas nada. Tu cuenta está segura.
            </p>
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 20px;">
          <p style="color: #999; font-size: 12px;">
            © ${new Date().getFullYear()} Trading Journal. Todos los derechos reservados.
          </p>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Restablecer Contraseña - Trading Journal

Hemos recibido una solicitud para restablecer la contraseña de tu cuenta.

Para restablecer tu contraseña, visita el siguiente enlace:
${resetLink}

Este enlace expirará en 1 hora por motivos de seguridad.

Si no solicitaste restablecer tu contraseña, puedes ignorar este correo. Tu cuenta está segura.

© ${new Date().getFullYear()} Trading Journal
    `;

    return this.sendEmail({
      to: email,
      subject: 'Restablecer Contraseña - Trading Journal',
      html: htmlContent,
      text: textContent,
    });
  }
}

export const emailService = new EmailService();
