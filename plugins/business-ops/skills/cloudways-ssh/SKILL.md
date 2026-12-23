---
name: cloudways-ssh
description: SSH into Cloudways WordPress servers to run WP-CLI commands, manage files, check logs, and administer WordPress installations. Use when the user asks to check WordPress, run WP-CLI, manage plugins/themes, check server logs, or do anything on the Cloudways server.
user-invocable: true
---

# Cloudways SSH Skill

Connect to Cloudways-hosted WordPress installations via SSH to run WP-CLI commands, manage files, check logs, and administer sites.

## Usage

```
/cloudways-ssh
```

Or Codex will automatically use this skill when you ask about WordPress admin tasks, WP-CLI, server logs, plugin management, or Cloudways server operations.

## Connection Details

SSH is configured via `~/.ssh/config` with the alias `thames-boilers-wp`:

```bash
ssh thames-boilers-wp
```

The host, username, key and the list of sites with their app IDs are private, and this skill is published in a public repo. Read them from `~/.ssh/cloudways-servers.md` on George's Mac, and never copy them back into this file. If that file is missing (for example in a cloud session), run `ssh thames-boilers-wp "ls ~/applications"` or ask George.

## Key Paths

Each WordPress installation lives at:
```
~/applications/{app_id}/public_html/
```

## Common Commands

### WP-CLI (always specify --path)

```bash
# Post count
ssh thames-boilers-wp "cd ~/applications/{app_id}/public_html && wp post list --post_type=post --post_status=publish --format=count"

# List recent posts
ssh thames-boilers-wp "cd ~/applications/{app_id}/public_html && wp post list --post_type=post --post_status=publish --fields=ID,post_title,post_date --format=table --orderby=date --order=DESC --posts_per_page=10"

# Check plugins
ssh thames-boilers-wp "cd ~/applications/{app_id}/public_html && wp plugin list --format=table"

# Check theme
ssh thames-boilers-wp "cd ~/applications/{app_id}/public_html && wp theme list --format=table"

# Database search/replace (dry-run first!)
ssh thames-boilers-wp "cd ~/applications/{app_id}/public_html && wp search-replace 'old-url' 'new-url' --dry-run"

# Export database
ssh thames-boilers-wp "cd ~/applications/{app_id}/public_html && wp db export -"

# Check site health
ssh thames-boilers-wp "cd ~/applications/{app_id}/public_html && wp option get siteurl && wp option get home"
```

### Server / Logs

```bash
# Nginx error log (Cloudways path)
ssh thames-boilers-wp "tail -50 ~/applications/{app_id}/logs/error.log"

# PHP error log
ssh thames-boilers-wp "tail -50 ~/applications/{app_id}/logs/php-fpm-error.log 2>/dev/null"

# Disk usage
ssh thames-boilers-wp "du -sh ~/applications/{app_id}/public_html/wp-content/uploads/"
```

### Working with Other Sites

Replace `{app_id}` with the app ID from `~/.ssh/cloudways-servers.md`. Example:
```bash
ssh thames-boilers-wp "cd ~/applications/{app_id}/public_html && wp post list --post_status=publish --format=count"
```

## Notes

- WP-CLI is available at `/usr/local/bin/wp`
- Thames Boilers Blog has 417 published posts
- The Thames Boilers Blog app uses a Cloudways staging URL — it's the headless CMS backend for the Astro frontend
