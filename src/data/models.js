// Small working models beside each client project. They show the kind of logic I built,
// with made-up sample data: no client code, screens or records.
export const billingModel = {
  title: 'Try it: payment events',
  real: 'Send a payment',
  fake: 'Send a fake one',
  start: 'A payment event has to prove it really came from Stripe.',
  checking: 'Checking the signature…',
  accepted: 'Signature matches. The plan is switched on.',
  rejected: 'Signature doesn’t match. Rejected, nothing changes.',
}

export const rolesModel = {
  title: 'Try it: who sees what',
  total: 24,
  // Sample rules: which of the 24 sample students each role can see.
  roles: [
    { name: 'Office', sees: () => true },
    { name: 'Counsellor', sees: (i) => i % 5 === 1 },
    { name: 'Partner', sees: (i) => i % 8 >= 5 },
    { name: 'Franchise', sees: (i) => i >= 8 && i < 16 },
  ],
  text: (role, count, total) => `${role} sees ${count} of ${total} sample students.`,
}

export const leaveModel = {
  title: 'Try it: book some leave',
  balance: 20,
  weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  holiday: 9,
  // Booked by itself when the model comes into view: Thursday to Monday.
  example: [3, 4, 7],
  start: 'Tap a day for leave, again for a half day, again to revoke.',
  exampleText: 'Thursday to Monday costs 3 days. The weekend is free.',
  full: 'Full day booked.',
  half: 'Changed to a half day.',
  revoked: 'Revoked. The day goes back to the balance.',
  weekend: 'Weekend. Nothing is deducted.',
  publicHoliday: 'Public holiday. Nothing is deducted.',
}
