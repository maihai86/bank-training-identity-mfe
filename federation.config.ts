import { withNativeFederation, shareAll } from '@angular-architects/native-federation';

export default withNativeFederation({
  name: 'identity-mfe',
  exposes: {
    // Expose routes module — Shell lazy-loads toàn bộ routing
    './Routes': './src/app/identity.routes.ts',
  },
  shared: {
    ...shareAll({
      singleton: true,
      strictVersion: true,
      requiredVersion: 'auto',
    }),
  },
});
