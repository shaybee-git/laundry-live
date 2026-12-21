import { Button } from '@dhulai/ui';
import { Link } from 'expo-router';

/** Opens the UI kit screen (every component, both themes, English and Urdu). */
export function KitLink() {
  return (
    <Link href="/kit" asChild>
      <Button title="Open the UI kit" variant="secondary" trailingIcon="chev" />
    </Link>
  );
}
