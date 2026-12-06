import { createInvitationUrl } from '../session/invitationCode';

export async function exportInviteQr(code: string, groupName: string) {
  const invitationUrl = createInvitationUrl(window.location.origin, code);
  const { toString } = await import('qrcode');
  const svg = await toString(invitationUrl.href, { type: 'svg', errorCorrectionLevel: 'M', margin: 4 });
  const name = groupName.normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
  const objectUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = name ? `convite-${name}.svg` : 'convite.svg';
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}
