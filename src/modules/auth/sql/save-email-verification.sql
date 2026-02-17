-- Save email verification code (upsert)
INSERT INTO email_verifications (email, codigo, expira_at)
VALUES ($1, $2, $3)
ON CONFLICT (email)
DO UPDATE SET
  codigo = EXCLUDED.codigo,
  expira_at = EXCLUDED.expira_at,
  intentos = 0