-- Migration: Remove Website Launch Details module table
drop table if exists public.website_launch_details;
notify pgrst, 'reload schema';
