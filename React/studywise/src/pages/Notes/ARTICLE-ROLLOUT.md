# Article Notes rollout

The article UI expects the additive schema described in `notes_articles.sql.example`.
This file is a schema draft and has not been applied to Supabase.

Before deployment, have the database administrator configure and verify access for
the new subjects and topics tables alongside the existing notes access model.
The existing notes rows and PDF URLs are preserved by the schema draft.

Article content is an ordered JSON array of blocks. Supported types are paragraph,
heading, subheading, bullets, numbered, table, image and example. Bold text uses
double asterisks. Tables use one row per line and vertical bars between cells.
Images currently use a URL and caption. Reading order uses the article sort order.
