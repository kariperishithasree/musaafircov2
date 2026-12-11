/**
 * Central place for the business / legal details used across the policy pages
 * (Privacy Policy, Terms & Conditions, Refund & Cancellation).
 *
 * TODO: Replace the [PLACEHOLDER] values below with the registered business
 * details before going live with payments.
 */
export const company = {
  brand: 'MusaafirCo',
  email: 'support.musaafir@gmail.com',
  phone: '+91 95500 86457',
  whatsappNumber: '919550086457',
  whatsappUrl:
    'https://wa.me/919550086457?text=Hi%20MusaafirCo!%20I%27d%20like%20to%20know%20more%20about%20your%20trips.',
  whatsappCommunityUrl: 'https://chat.whatsapp.com/IclvkAuZXKpI6uyqIFpi7g',
  instagramHandle: '@musaafirco._',
  instagramUrl: 'https://www.instagram.com/musaafirco._/',
  website: 'https://musaafirco.in',
  // Refund is processed within this window once a cancellation is approved.
  refundWindow: '3–7 business days',
  // Cancellations are only eligible for a refund if made before this cutoff.
  cancellationCutoff: '72 hours before the trip start time',
} as const
