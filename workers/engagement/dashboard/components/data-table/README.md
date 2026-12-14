# Reusable table

`dataTable(root,{title,columns,sort,filename,source})` keeps filtering and pagination independent of the dashboard. Supply a unique root ID so browser preferences do not overlap. Call `update(rows)` on refresh, `first()` when changing dates, and `reset()` when switching views. The default source sorts all matches before slicing. Page size changes keep the old first row on the new page. CSV and JSON use visible columns and either all filtered rows or the current page.

This is client-side pagination. It does not reduce D1 reads. The search term is session-local; density, hidden columns and page size are stored on the dashboard device, not in the analytics database. Test with 321 local rows: 250 per page should leave 71 on the final page. Filtering must reset the page.
