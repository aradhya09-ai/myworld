import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Card, ErrorCard, Loader, Shell } from '../components/UI';
import { getCachedCertificate, db } from '../lib/db';
import { certificateDataUrl, downloadCertificate } from '../lib/certificate';
import { useApp } from '../lib/store';
import { gamePath } from '../lib/seed';

export default function CertificateView() {
  const { id } = useParams();
  const { visitor } = useApp();
  const navigate = useNavigate();
  const [cert, setCert] = useState(null);
  const [status, setStatus] = useState('loading');
  const [image, setImage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      setStatus('loading');
      try {
        const found = getCachedCertificate(id) || (await db.getCertificateById(id));
        if (!alive) return;
        if (!found) {
          setStatus('missing');
          return;
        }
        setCert(found);
        setStatus('ready');
      } catch {
        if (alive) setStatus('missing');
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    let alive = true;
    if (!cert) return;
    certificateDataUrl(cert)
      .then((url) => {
        if (alive) setImage(url);
      })
      .catch((err) => setError(err?.message || 'Could not draw this certificate.'));
    return () => {
      alive = false;
    };
  }, [cert]);

  if (status === 'loading') {
    return (
      <Shell>
        <Loader label="Unrolling your certificate…" />
      </Shell>
    );
  }

  if (status === 'missing' || !cert) {
    return (
      <Shell>
        <ErrorCard message="We could not find that certificate. It may belong to another device, or the link has a typo.">
          <Button as={Link} to="/certificates" className="mt-4" variant="soft">
            See my certificates
          </Button>
        </ErrorCard>
      </Shell>
    );
  }

  if (visitor && cert.visitorId !== visitor.id) {
    return (
      <Shell>
        <ErrorCard message="This certificate belongs to another lovely visitor. Only they can open it.">
          <Button as={Link} to="/certificates" className="mt-4" variant="soft">
            Back to my certificates
          </Button>
        </ErrorCard>
      </Shell>
    );
  }

  const handleDownload = async () => {
    setBusy(true);
    setError('');
    try {
      await downloadCertificate(cert);
    } catch (err) {
      setError(err?.message || 'Could not download the PNG. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/certificates" className="text-xs font-semibold text-dark/60 hover:text-dark">
            ← All certificates
          </Link>
          <h1 className="font-hand text-3xl text-dark sm:text-4xl">{cert.title}</h1>
          <p className="text-xs text-dark/55">
            {cert.visitorName} · {new Date(cert.issuedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleDownload} disabled={busy}>
            {busy ? 'Preparing PNG…' : 'Download certificate PNG'}
          </Button>
          <Button variant="soft" onClick={() => navigate(gamePath(cert.gameId))}>
            Play this game again
          </Button>
        </div>
      </div>

      {error ? <p className="mb-3 text-sm font-semibold text-[#B23A5F]">{error}</p> : null}

      <Card className="overflow-hidden p-2 sm:p-4">
        {image ? (
          <img
            src={image}
            alt={`${cert.title} certificate awarded to ${cert.visitorName}`}
            className="w-full rounded-2xl shadow-soft"
          />
        ) : (
          <Loader label="Painting hearts and ribbons…" />
        )}
      </Card>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {cert.stats?.map((stat) => (
          <Card key={stat.label} className="p-4 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dark/50">{stat.label}</p>
            <p className="mt-1 font-hand text-2xl text-dark">{stat.value}</p>
          </Card>
        ))}
      </div>

      <p className="mt-4 text-center text-xs text-dark/45">
        Certificate ID {cert.id} · stored for {cert.visitorName} · you can download it again any time.
      </p>
    </Shell>
  );
}
