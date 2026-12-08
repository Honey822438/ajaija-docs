# Seeding

1. Supabase → Authentication → Users → **Add user** (tick *Auto Confirm*) for each:
   - alice@ajaia-demo.test / Demo-pass-123
   - bob@ajaia-demo.test / Demo-pass-123
   - carol@ajaia-demo.test / Demo-pass-123
   The `on_auth_user_created` trigger creates their `profiles` rows.
2. Run this in the SQL editor for sample docs (one shared with Bob):

```sql
with a as (select id from profiles where email = 'alice@ajaia-demo.test'),
     d1 as (
       insert into documents (owner_id, title, content)
       select id, 'Welcome to Ajaia Docs', '{"type":"doc","content":[{"type":"heading","attrs":{"level":1},"content":[{"type":"text","text":"Welcome"}]},{"type":"paragraph","content":[{"type":"text","text":"This doc is private to Alice."}]}]}'
       from a returning id),
     d2 as (
       insert into documents (owner_id, title, content)
       select id, 'Team plan (shared with Bob)', '{"type":"doc","content":[{"type":"bulletList","content":[{"type":"listItem","content":[{"type":"paragraph","content":[{"type":"text","text":"Bob can edit this"}]}]}]}]}'
       from a returning id)
insert into document_shares (document_id, user_id)
select d2.id, p.id from d2, profiles p where p.email = 'bob@ajaia-demo.test';
```
