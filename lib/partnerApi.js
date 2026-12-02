/** Browser-side fetch for the partner and admin pages: our own /api routes, JSON in and out. */
export const partnerApi = async (url, init) => {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json' } });
  const body = await res.json().catch(() => ({}));
  if (!body.success) {
    const error = new Error(body.error?.message ?? 'Something went wrong. Please try again.');
    error.status = res.status;
    throw error;
  }
  return body.data;
};
