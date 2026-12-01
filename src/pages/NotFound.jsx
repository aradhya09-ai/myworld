import { Link } from 'react-router-dom';
import { Cat } from '../components/Cat';
import { Button, Card } from '../components/UI';
import { FloatingDecor } from '../components/Decor';

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-5">
      <FloatingDecor hearts={10} sparkles={12} />
      <Card className="relative z-10 max-w-lg p-8 text-center">
        <div className="mx-auto w-fit animate-floaty">
          <Cat size={170} />
        </div>
        <h1 className="mt-2 font-hand text-4xl text-dark">This page wandered off 🎀</h1>
        <p className="mt-2 text-sm text-dark/65">
          The cat looked everywhere — under the bed, inside the ribbon drawer — and still could not find it.
        </p>
        <Button as={Link} to="/games" className="mt-5">
          Back to the game zone
        </Button>
      </Card>
    </div>
  );
}
