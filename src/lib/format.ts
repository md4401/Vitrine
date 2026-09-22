export function formatWhatsApp(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 13) {
    return `+${digits.slice(0, 2)} (${digits.slice(2, 4)}) ${digits.slice(4, 9)}-${digits.slice(9)}`;
  }
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  return value;
}

export function getWhatsAppUrl(value: string, businessName: string, intent = "gostaria de agendar um horário") {
  const digits = value.replace(/\D/g, "");
  const message = encodeURIComponent(`Olá! Vi o site da ${businessName} e ${intent}.`);
  return `https://wa.me/${digits}?text=${message}`;
}
