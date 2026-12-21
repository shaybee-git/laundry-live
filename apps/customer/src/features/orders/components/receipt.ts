import type { Catalog, OrderDetail } from '@dhulai/contracts';
import { formatKarachiDate, formatPKR } from '@dhulai/utils';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface ReceiptLabels {
  title: string;
  line: (count: number, item: string, service: string) => string;
  deliveryFee: string;
  express: string;
  promo: (code: string) => string;
  credit: string;
  total: string;
}

/** Builds a one-page PDF receipt and opens the share sheet. */
export async function shareReceipt(
  order: OrderDetail,
  catalog: Catalog | undefined,
  labels: ReceiptLabels,
) {
  const serviceName = (key: string) => catalog?.services.find((s) => s.key === key)?.name ?? key;
  const row = (a: string, b: string) =>
    `<tr><td>${escape(a)}</td><td class="r">${escape(b)}</td></tr>`;
  const rows = [
    ...order.lines.map((l) =>
      row(labels.line(l.quantity, l.name, serviceName(l.service)), formatPKR(l.lineTotal)),
    ),
    order.bill.deliveryFee ? row(labels.deliveryFee, formatPKR(order.bill.deliveryFee)) : '',
    order.bill.expressFee ? row(labels.express, formatPKR(order.bill.expressFee)) : '',
    order.bill.discount && order.bill.promoCode
      ? row(labels.promo(order.bill.promoCode), `– ${formatPKR(order.bill.discount)}`)
      : '',
    order.bill.credit ? row(labels.credit, `– ${formatPKR(order.bill.credit)}`) : '',
  ].join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body{font-family:-apple-system,Roboto,sans-serif;color:#0F1A3D;padding:32px}
    h1{font-size:22px;margin:0 0 4px}p{color:#5A6A82;margin:0 0 20px}
    table{width:100%;border-collapse:collapse;font-size:14px}td{padding:8px 0;border-bottom:1px solid #E3E9F5}
    .r{text-align:right}tfoot td{font-weight:700;font-size:16px;border:0;padding-top:14px}
  </style></head><body>
    <h1>${escape(labels.title)} · ${escape(order.number)}</h1>
    <p>${escape(formatKarachiDate(new Date(order.placedAt), 'long'))} · ${escape(order.payment.label)}</p>
    <table><tbody>${rows}</tbody><tfoot>${row(labels.total, formatPKR(order.bill.total))}</tfoot></table>
  </body></html>`;
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: labels.title,
    });
  }
}
