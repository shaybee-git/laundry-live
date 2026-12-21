/**
 * Draft legal copy for the website, built only from the business rules in
 * master prompt §0.2 and §5.5. Marked as a draft on the page until reviewed.
 * Each page is a list of sections: s1…sN with a heading (h) and body (b).
 */
export const legalText = {
  privacy: {
    s1: {
      h: 'What we collect',
      b: 'Your name, mobile number, pickup addresses, order history and, if you pay by card, a token from our payment provider. We never see or store your full card number.',
    },
    s2: {
      h: 'Why we use it',
      b: 'To pick up, clean and deliver your orders, send you order updates, take payment and help you when something goes wrong.',
    },
    s3: {
      h: 'Who sees it',
      b: 'Your rider sees your first name, pickup address and slot. Phone numbers are masked between you and the rider, and chat goes through Dhulai. Partner laundries see your order, not your contact details.',
    },
    s4: {
      h: 'Riders and partners',
      b: 'Rider CNIC numbers and payout accounts are encrypted. Identity documents are kept in private storage and opened only by authorised staff, and every such access is logged.',
    },
    s5: {
      h: 'Your choices',
      b: 'You can sign out of every device, see and delete saved addresses and cards, and delete your account from the Account screen.',
    },
  },
  terms: {
    s1: {
      h: 'The service',
      b: 'Dhulai picks up laundry, dry cleaning and ironing from your door in our Lahore service areas and brings it back in a 2-hour slot you choose, between 9 am and 10 pm.',
    },
    s2: {
      h: 'Prices',
      b: 'You pay per piece at the prices shown when you book. Pickup and delivery is free on orders from Rs 1,000, otherwise Rs 150. Express adds Rs 150. The final count is confirmed with you at pickup.',
    },
    s3: {
      h: 'Turnaround',
      b: 'Ironing takes about 24 hours, laundry 48 hours and dry cleaning 72 hours from pickup. Express is faster where available.',
    },
    s4: {
      h: 'Promotions',
      b: 'One promo code per order. Codes have their own minimum order, end date and limits, shown when you apply them.',
    },
    s5: {
      h: 'Delivery',
      b: 'Your order is handed over only when you share the 4-digit delivery code from the app with the rider.',
    },
    s6: {
      h: 'Cancelling',
      b: 'You can cancel for free until your rider is on the way to you.',
    },
  },
  refunds: {
    s1: {
      h: 'Damage cover',
      b: 'Every order has damage cover up to Rs 10,000. Report a damaged or missing piece within 48 hours of delivery from the order screen, with a photo.',
    },
    s2: {
      h: 'How refunds are paid',
      b: 'Approved refunds go to your Dhulai wallet or back to the way you paid.',
    },
    s3: {
      h: 'Cancellations',
      b: 'Orders cancelled before the rider is on the way are refunded in full.',
    },
    s4: {
      h: 'On time, or the next pickup is free',
      b: 'If we miss your delivery slot, your next pickup and delivery is free.',
    },
  },
} as const;
