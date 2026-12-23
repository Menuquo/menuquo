import { Suspense } from 'react';
import { Login } from '../login';

export default function SignInPage() {
  const showDemo =
    process.env.NODE_ENV !== 'production' || process.env.SHOW_DEMO === 'true';
  return (
    <Suspense>
      <Login mode="signin" showDemo={showDemo} />
    </Suspense>
  );
}
