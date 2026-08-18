-- Reset the Google Sheet sync pointer so the next run reprocesses from row 0.
delete from public.sync_state where source = 'google_sheet';
