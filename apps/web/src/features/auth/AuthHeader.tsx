'use client';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import { alpha } from '@mui/material/styles';
import { Logo, brand } from '@cvforge/ui';
import { ROUTES } from '@/lib/routes';

/** Slim header for the sign-in and sign-up pages: the logo leads back to the landing page. */
export function AuthHeader({ mode }: { mode: 'login' | 'signup' | 'recovery' }) {
  // Sign-up and password-recovery pages offer "Sign in"; the sign-in page offers "Create account".
  const signup = mode !== 'login';
  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: (t) => t.zIndex.appBar,
        bgcolor: alpha('#ffffff', 0.86),
        backdropFilter: 'saturate(160%) blur(12px)',
        borderBottom: `1px solid ${brand.line}`,
      }}
    >
      <Container
        maxWidth="lg"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          height: { xs: 56, sm: 64 },
        }}
      >
        <Link
          href={ROUTES.home}
          aria-label="CVForge home"
          style={{ display: 'inline-flex', textDecoration: 'none', color: 'inherit' }}
        >
          <Logo />
        </Link>
        <Button
          component={Link}
          href={signup ? ROUTES.signIn : ROUTES.signUp}
          color="inherit"
          size="small"
          sx={{ flexShrink: 0 }}
        >
          {signup ? 'Sign in' : 'Create account'}
        </Button>
      </Container>
    </Box>
  );
}
