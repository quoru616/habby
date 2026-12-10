@echo off
title Habby bot
rem Starts the Habby Telegram bot (Claude Code) and the auto-review helper. Keep both windows open.
cd /d "%USERPROFILE%\tg-claude"
rem Auto-review: when you tick "ready" in Review, Claude analyses the day by itself (minimised window).
start "Habby auto-review" /min cmd /k "bun watch.js"
powershell -NoExit -Command "claude --channels plugin:telegram@claude-plugins-official"
