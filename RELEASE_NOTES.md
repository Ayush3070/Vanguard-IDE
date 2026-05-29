# Release Notes

## v0.1.0 — First public frontend release

### Highlights

- Browser-based IDE shell with Monaco Editor
- Local folder explorer using `webkitdirectory`
- Multi-tab editing with dirty-state tracking
- Backend-powered security scan panel
- Local workspace saving through `Cmd/Ctrl + S`
- Dark and light theme switching
- File-name search across the loaded workspace

### Notes

- This release ships the frontend experience and the local Node.js backend workflow.
- The security scanner is currently heuristic-based and will be upgraded with real LLM integration in a future release.
- Edited files are written into the local `vanguard_workspace` directory through the backend server.
