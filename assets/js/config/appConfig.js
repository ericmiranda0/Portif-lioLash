/**
 * Configurações centrais da aplicação.
 */
export const APP_CONFIG = {
  whatsappNumber: '5588999187227',
  whatsappMessage: 'Olá! Gostaria de agendar minha sessão de extensão de cílios.',
};

export function generateWhatsAppUrl(techniqueName) {
  const message = techniqueName
    ? `Olá! Gostaria de agendar uma sessão para a técnica ${techniqueName}.`
    : APP_CONFIG.whatsappMessage;
  return `https://wa.me/${APP_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
