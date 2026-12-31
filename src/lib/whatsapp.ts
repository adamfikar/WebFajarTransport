export function sanitizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`
  }
  return digits || '6281116006645'
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = sanitizeWhatsAppNumber(phone)
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}

export function buildQuickInquiryWaUrl(params: {
  phone: string
  busName: string
  destination: string
  dateLabel: string
}): string {
  const dest = params.destination.trim() || 'Belum ditentukan'
  const dateText = params.dateLabel.trim() || 'Fleksibel'
  const message = [
    'Halo Fajar Transport, saya ingin menanyakan ketersediaan & penawaran harga sewa bus pariwisata:',
    `• Armada: ${params.busName}`,
    `• Tujuan: ${dest}`,
    `• Estimasi Tanggal: ${dateText}`,
    '',
    'Mohon infonya ya, terima kasih!',
  ].join('\n')

  return buildWhatsAppUrl(params.phone, message)
}

export function buildFleetPovWaUrl(params: {
  phone: string
  busName: string
  seatConfigLabel: string
  seatId: string
  vipSeats?: string[]
  customIntro?: string
}): string {
  const vipNote =
    params.vipSeats && params.vipSeats.length > 0
      ? `\n• Rencana kursi panitia/VIP: ${params.vipSeats.join(', ')}`
      : ''

  const intro =
    params.customIntro?.trim() ||
    `Halo Fajar Transport, saya baru saja mengecek denah & POV kabin *${params.busName} (${params.seatConfigLabel})* di website (kursi ${params.seatId}).`

  const message = `${intro}${vipNote}\n\nBoleh minta informasi tarif sewa & ketersediaan unitnya? Terima kasih!`
  return buildWhatsAppUrl(params.phone, message)
}

export function buildSharePovToGroupWaUrl(params: {
  busName: string
  seatConfigLabel: string
  seatId: string
  shareUrl: string
}): string {
  const message = `Cek denah & tampilan POV dalam bus Fajar Transport (*${params.busName} · ${params.seatConfigLabel}*) untuk rencana perjalanan kita yuk! Bisa klik tiap kursinya (contoh Kursi ${params.seatId}):\n${params.shareUrl}`
  return `https://wa.me/?text=${encodeURIComponent(message)}`
}

export function normalizeTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
