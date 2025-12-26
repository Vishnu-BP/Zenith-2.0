CREATE OR REPLACE FUNCTION get_budget_progress_for_user(p_user_id uuid)
RETURNS TABLE (
  budget_id uuid,
  budget_category public.transaction_category,
  budget_limit_amount double precision,
  budget_period text,
  budget_start_date date,
  spent double precision,
  percentage double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    b.id as budget_id,
    b.category as budget_category,
    b.limit_amount as budget_limit_amount,
    b.period as budget_period,
    b.start_date::date as budget_start_date,
    COALESCE(SUM(t.amount), 0) AS spent,
    CASE
      WHEN b.limit_amount > 0 THEN (COALESCE(SUM(t.amount), 0) / b.limit_amount) * 100
      ELSE 0
    END AS percentage
  FROM
    public.budgets b
  LEFT JOIN
    public.transactions t ON b.user_id = t.user_id
                        AND b.category = t.category
                        AND t.type = 'expense'
                        AND t.date >=
                            CASE
                                WHEN b.period = 'weekly' THEN date_trunc('week', NOW())
                                WHEN b.period = 'monthly' THEN date_trunc('month', NOW())
                                WHEN b.period = 'yearly' THEN date_trunc('year', NOW())
                                ELSE b.start_date::date -- Fallback or error
                            END
                        AND t.date <= NOW() -- Current date
  WHERE
    b.user_id = p_user_id
  GROUP BY
    b.id, b.category, b.limit_amount, b.period, b.start_date
  ORDER BY
    b.category;
END;
$$;