import { z } from 'zod';
import { email, mobile, password } from './primitives.js';

/**
 * Partner (affiliate) programme schemas, shared by the API and the website.
 *
 * Partners are not shop owners: they have their own account (phone + password), apply,
 * are approved by the platform admin, and then share a referral code. They earn a
 * commission on a referred shop's first website payment.
 */

/** What the applicant does today; helps the admin decide and plan training. */
export const PARTNER_OCCUPATIONS = ['student', 'homemaker', 'job_seeker', 'working', 'business_owner', 'other'];
/** Yes / maybe / no answers on the application. */
export const PARTNER_INTEREST = ['yes', 'maybe', 'no'];
export const PARTNER_HOURS = ['under_5', '5_to_10', '10_to_20', 'over_20'];

/** The ways an applicant says they will promote StoreFlick. They pick one or more. */
export const PARTNER_PROMOTION_METHODS = [
  'visit_shops', 'social_status', 'social_posts', 'phone_calls', 'friends_family', 'other',
];

/** Where a partner is with a shop they added; their own follow-up list. */
export const CLAIM_STAGES = ['new', 'interested', 'call_back', 'not_interested'];

const claimNote = z.string().trim().max(300, 'Keep the note under 300 characters');
/** A day to call the shop back, YYYY-MM-DD. */
const callBackOn = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date');

export const PARTNER_STATUSES = ['pending', 'approved', 'rejected', 'suspended'];
export const COMMISSION_STATUSES = ['pending', 'paid', 'reversed'];

/** A partner's referral code: 4–12 letters or digits, stored and compared in upper case. */
export const referralCode = z
  .string({ invalid_type_error: 'Referral code must be text' })
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{4,12}$/, 'Enter a valid referral code');

/** A UPI id such as name@okaxis. Where commission is paid. */
export const upiId = z
  .string({ invalid_type_error: 'UPI id must be text' })
  .trim()
  .max(100, 'UPI id is too long')
  .regex(/^[A-Za-z0-9._-]{2,256}@[A-Za-z]{2,64}$/, 'Enter a valid UPI id, like name@okaxis');

const personName = z.string().trim().min(2, 'Enter your name').max(80, 'Name is too long');
const city = z.string().trim().min(2, 'Enter your city').max(60, 'City is too long');

export const partnerSignupSchema = z
  .object({
    name: personName,
    phone: mobile,
    password,
    email: email.optional(),
    city,
    upiId: upiId.optional(),
    occupation: z.enum(PARTNER_OCCUPATIONS, { errorMap: () => ({ message: 'Choose what you do now' }) }),
    /** Comfortable talking to shop owners face to face or on the phone? */
    communicationInterest: z.enum(PARTNER_INTEREST, { errorMap: () => ({ message: 'Choose an answer' }) }),
    /** Interested in marketing: sharing on WhatsApp/Instagram, visiting shops? */
    marketingInterest: z.enum(PARTNER_INTEREST, { errorMap: () => ({ message: 'Choose an answer' }) }),
    promotionMethods: z
      .array(z.enum(PARTNER_PROMOTION_METHODS), { errorMap: () => ({ message: 'Choose at least one way' }) })
      .min(1, 'Choose at least one way')
      .max(PARTNER_PROMOTION_METHODS.length)
      .transform((list) => [...new Set(list)]),
    hoursPerWeek: z.enum(PARTNER_HOURS, { errorMap: () => ({ message: 'Choose how much time you have' }) }),
    languages: z.string().trim().max(100, 'Keep it short').optional(),
    /** Anything else, shown to the admin when reviewing. */
    about: z.string().trim().max(500, 'Keep it under 500 characters').optional(),
  })
  .strict();

export const partnerLoginSchema = z
  .object({
    phone: mobile,
    password: z.string().min(1, 'Enter your password').max(128),
  })
  .strict();

export const partnerProfileUpdateSchema = z
  .object({
    email: email.nullable().optional(),
    city: city.optional(),
    upiId: upiId.nullable().optional(),
  })
  .strict();

/** A partner telling us "this shop is mine" before the shop pays. First claim wins. */
export const partnerClaimSchema = z
  .object({
    shopPhone: mobile,
    shopName: z.string().trim().min(2, 'Enter the shop name').max(80, 'Shop name is too long'),
    stage: z.enum(CLAIM_STAGES).optional(),
    note: claimNote.optional(),
  })
  .strict();

/** The partner updating their follow-up on a shop they added. */
export const partnerClaimUpdateSchema = z
  .object({
    stage: z.enum(CLAIM_STAGES).optional(),
    note: claimNote.nullable().optional(),
    callBackOn: callBackOn.nullable().optional(),
  })
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');

/* ───────────── Admin ───────────── */

export const adminPartnerListQuery = z
  .object({ status: z.enum(PARTNER_STATUSES).default('pending') })
  .strict();

export const adminPartnerApproveSchema = z
  .object({
    /** Leave out to generate one from the partner's name. */
    code: referralCode.optional(),
    /** Leave out to use the platform default (PARTNER_COMMISSION_PERCENT). */
    commissionPercent: z.number().int().min(1).max(100).optional(),
  })
  .strict();

export const adminPartnerStatusSchema = z
  .object({ status: z.enum(['rejected', 'suspended', 'approved']) })
  .strict();

export const adminCommissionListQuery = z
  .object({ status: z.enum(COMMISSION_STATUSES).default('pending') })
  .strict();

export const adminCommissionPaidSchema = z
  .object({ payoutRef: z.string().trim().max(100).optional() })
  .strict();
