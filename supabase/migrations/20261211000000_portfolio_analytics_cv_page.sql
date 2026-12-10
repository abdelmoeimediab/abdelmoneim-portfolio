-- The CV page (/cv) is its own page in the visitor analytics: allow page = 'cv'.
alter table public.portfolio_analytics drop constraint if exists portfolio_analytics_page_check;
alter table public.portfolio_analytics add constraint portfolio_analytics_page_check
  check (page in ('home', 'work', 'experience', 'contact', 'client', 'rig', 'identity', 'project', 'cv'));
