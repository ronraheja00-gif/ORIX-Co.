-- Run once in Supabase > SQL Editor. Safe to run again.
-- Python is the only training on sale; the other three can't be bought and their prices are private.
begin;
update public.products set on_sale = false where id in ('mcp-track', 'ai-frontend-track', 'ai-backend-track');
update public.products set name = 'Internship Training: Python' where id = 'python-track';
update public.learn_courses set title = 'Internship Training: Python' where id = 'python';
drop policy if exists "anyone can see products" on public.products;
create policy "anyone can see products" on public.products for select to anon, authenticated using (on_sale);
drop policy if exists "buyers see what they ordered" on public.products;
create policy "buyers see what they ordered" on public.products for select to authenticated
  using (exists (select 1 from public.orders o where o.product = products.id and o.user_id = (select auth.uid())));
commit;
select id, name, price_inr, on_sale from public.products order by id;
