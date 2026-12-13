# Contributing to Smartroots Discovery

Thanks for helping students find their direction.

## Setup
```bash
npm install
npm run dev      # http://localhost:3000
```

## Before you open a pull request
```bash
npm run lint     # type-check
npm test         # unit and API tests
npm run build    # production build and prerender
```
GitHub Actions runs the same three commands.

## Guidelines
- Keep student data in the browser. Nothing from the quiz should be sent to a server except the optional mentor request.
- Career and exam facts change; point to official sources rather than hard-coding claims.
- The career data and model are rebuilt with `npm run ml:data` and `npm run ml:train` (see `ml/README.md`). Do not edit the generated JSON by hand.
- Add a test for new logic in `src/lib`.
