'use client';

import { useEffect } from 'react';
import { saveRef } from '../lib/referral.js';

/** Remembers a partner's `?ref=CODE` from any page of the site (see lib/referral.js). */
export function RefCapture() {
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref) saveRef(ref);
  }, []);
  return null;
}
