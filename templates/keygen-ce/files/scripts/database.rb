require 'pg'

%w[DATABASE_URL REDIS_URL KEYGEN_HOST KEYGEN_PORTAL_HOST KEYGEN_ACCOUNT_ID SECRET_KEY_BASE
   ENCRYPTION_PRIMARY_KEY ENCRYPTION_DETERMINISTIC_KEY ENCRYPTION_KEY_DERIVATION_SALT].each do |key|
  abort "Missing #{key}" if ENV.fetch(key, '').empty?
end
abort 'Invalid account ID' unless ENV['KEYGEN_ACCOUNT_ID'].match?(/\A[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\z/)

db = PG.connect(ENV.fetch('DATABASE_URL'))
db.exec('SELECT pg_advisory_lock(1807441381)')
begin
  tables = db.exec("SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'").getvalue(0, 0).to_i
  accounts = db.exec("SELECT to_regclass('public.accounts')").getvalue(0, 0)
  if tables == 0
    abort 'Missing initial administrator credentials' if %w[KEYGEN_ADMIN_EMAIL KEYGEN_ADMIN_PASSWORD].any? { |key| ENV.fetch(key, '').empty? }
    abort 'Invalid initial administrator email' unless ENV['KEYGEN_ADMIN_EMAIL'].match?(/\A[^\s@]+@[^\s@]+\.[^\s@]+\z/)
    abort 'Initial administrator password must have at least 6 characters' if ENV['KEYGEN_ADMIN_PASSWORD'].length < 6
    abort 'Migration requires an initialized database' if ARGV.first == 'migrate'
    # Upstream setup loads the schema. Never run it against a populated database.
    abort 'Keygen setup failed' unless system({ 'NO_SECRETS' => '1' }, '/app/scripts/entrypoint.sh', 'setup')
  else
    abort 'Database is partially initialized. Restore a backup or investigate manually.' unless accounts
    ids = db.exec('SELECT id::text FROM accounts').column_values(0)
    abort 'Database account does not match KEYGEN_ACCOUNT_ID' unless ids == [ENV.fetch('KEYGEN_ACCOUNT_ID')]
  end
  abort 'Keygen migration failed' unless system('/app/scripts/entrypoint.sh', 'release')
ensure
  db.exec('SELECT pg_advisory_unlock(1807441381)')
  db.close
end
