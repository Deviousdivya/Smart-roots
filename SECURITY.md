# Security and privacy

Smartroots is a career quiz for students, many of them minors, so it keeps as little as possible.

## What is kept, and where
- Quiz answers, the shortlist and result history live in the student's own browser (`localStorage`) and nowhere else.
- Nothing is sent to a server while taking the quiz. Only if a student chooses the optional AI mentor, a short summary of their profile (grade, stream, strengths, top fields, careers and one free-text dream) is sent to the mentor endpoint, which forwards it to Gemini. It is not stored.
- The server logs only the kind of failure and Google's HTTP status, never a student's answers or text.
- The Gemini key is read only on the server and is never sent to the browser.

## Protections
- Request bodies are limited to 16 KB and validated; a malformed key or body is treated as "not configured" or a 400.
- The mentor endpoint is rate limited per client.
- Security headers are set in `vercel.json`.

## Reporting a problem
Please open a private security advisory on GitHub instead of a public issue, and do not include a real student's name or answers.
