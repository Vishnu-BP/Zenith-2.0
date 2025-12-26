DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_category') THEN
        CREATE TYPE public.transaction_category AS ENUM (
            'food',
            'transport',
            'shopping',
            'bills',
            'entertainment',
            'health',
            'education',
            'salary',
            'freelance',
            'investment',
            'gift',
            'other'
        );
    END IF;
END
$$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'account_type') THEN
        CREATE TYPE public.account_type AS ENUM (
            'cash',
            'bank',
            'credit',
            'savings',
            'investment',
            'other'
        );
    END IF;
END
$$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_type') THEN
        CREATE TYPE public.transaction_type AS ENUM (
            'income',
            'expense'
        );
    END IF;
END
$$;