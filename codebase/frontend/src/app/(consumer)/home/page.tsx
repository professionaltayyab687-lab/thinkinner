import { Container } from '@/components/layout/container';
import { CurrentUserGreeting, SignOutButton } from '@/features/auth';

/** Placeholder protected page until the home screen lands (M3). */
export default function HomePage() {
  return (
    <main className="flex flex-1 py-12 lg:py-16">
      <Container className="flex flex-col items-start gap-6">
        <CurrentUserGreeting />
        <SignOutButton />
      </Container>
    </main>
  );
}
