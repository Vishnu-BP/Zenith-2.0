create function update_account_balance(account_id_param uuid, amount_param double precision)
returns void
language plpgsql
as $$
begin
  update public.accounts
  set balance = balance + amount_param
  where id = account_id_param;
end;
$$;
