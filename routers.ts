    country: loc.country,
    countryCode: loc.countryCode,
    city: loc.city,
    region: loc.region,
    latitude: loc.lat + (seed % 10) * 0.01,
  authAdvanced: authRouter,
});
export type AppRouter = typeof appRouter;
