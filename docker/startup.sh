#!/bin/bash
set -e

echo "Starting PostgreSQL..."
su - postgres -c "/usr/lib/postgresql/15/bin/pg_ctl -D /var/lib/postgresql/data -l /var/lib/postgresql/data/logfile start"

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL to be ready..."
until su - postgres -c "psql -c '\q'" 2>/dev/null; do
  sleep 1
done

echo "PostgreSQL is ready!"

# Create database if not exists
su - postgres -c "psql -tc \"SELECT 1 FROM pg_database WHERE datname = 'postgres'\" | grep -q 1 || psql -c 'CREATE DATABASE postgres;'"

# Run migrations
echo "Running database migrations..."
su - postgres -c "psql -d postgres -f /app/docker/init.sql"

echo "Starting Next.js..."
cd /app
npm start
