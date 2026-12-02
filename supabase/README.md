# Database (Supabase)

SQL files are numbered in the order they were made. Run them in **Supabase → SQL Editor**.

| File | What it adds |
|---|---|
| `000_full_schema.sql` | Everything below in one file. Use it for a **new** project. |
| `001_gifts_and_accounts.sql` | Gifts (one free gift every 3 days), profiles, pet owners |
| `002_guest_flags.sql` | Show/hide the country flag on a pet's plaque |
| `003_board.sql` | Community board: stories, kind-word notes, comments, hearts |
| `004_vip.sql` | VIP Garden niche for a pet (big arched niches on every floor) |
| `007_owned_gifts.sql` | Special gifts are bought once: who owns which |
| `008_vip_frees_shelf.sql` | A VIP shrine gives its ordinary shelf back |
| `009_name_latin.sql` | A pet's name in English letters (optional) |
| `010_translations.sql` | Kept translations of epitaphs, guestbook notes and board posts |
| `011_admin_stats.sql` | Daily visitors and AI usage for the admin page |
| `012_special_days.sql` | A pet's birthday and passing day (month-day, optional) |
| `013_media.sql` | Paid memory corner (10 photos + a clip) and 3 photos in the frame |
| `014_diary.sql` | The owner's diary, and thanking guestbook messages |
| `015_flower_kinds.sql` | Flowers come in kinds, one a day per visitor |
| `016_name_slugs.sql` | Shrine addresses from the pet's name; old addresses still open |
| `017_site_settings.sql` | Site-wide switches set from /admin (the plaza's season look) |

**Existing database:** run only the numbered files after the last one you ran.
Every file is safe to run more than once.

**Adding a change:** create the next number (`004_short_name.sql`), and add the same SQL to
`000_full_schema.sql` so a new project still gets everything from one file.
