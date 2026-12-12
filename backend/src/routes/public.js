import { Router } from 'express';
import * as catalog from '../controllers/catalogController.js';
import * as availability from '../controllers/availabilityController.js';
import { validate } from '../middlewares/validate.js';
import { IdParams } from '../validators/common.js';
import { AvailabilityDayQuery, AvailabilityRangeQuery, ServiceKeyParams } from '../validators/catalog.js';

/** Public pages: no sign-in needed. */
export function publicRouter() {
  const router = Router();

  // The catalogue (clinic details, services, doctors) changes when the clinic edits it, not between
  // two visits, so let browsers and any cache in front of the API reuse a copy for a minute and
  // refresh it in the background. Free times are deliberately left uncached: someone else may take
  // a slot at any moment, and a stale slot costs a patient more than the bytes it saves.
  const cacheFor = (seconds) => (_req, res, next) => {
    res.set('Cache-Control', `public, max-age=${seconds}, stale-while-revalidate=${seconds * 10}`);
    next();
  };

  router.get('/clinic', cacheFor(60), catalog.clinic);
  router.get('/services', cacheFor(60), catalog.services);
  router.get('/services/:idOrSlug', cacheFor(60), validate({ params: ServiceKeyParams }), catalog.service);
  router.get('/doctors', cacheFor(60), catalog.doctors);
  router.get('/doctors/:id', cacheFor(60), validate({ params: IdParams }), catalog.doctor);
  router.get('/availability', validate({ query: AvailabilityDayQuery }), availability.day);
  router.get('/availability/range', validate({ query: AvailabilityRangeQuery }), availability.range);

  return router;
}
