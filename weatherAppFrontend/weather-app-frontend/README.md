# WeatherApp Frontend

The React client for the WeatherApp capstone project. It lets users sign up, log in, search the current weather for a city, view their weather history and manage favourite cities.

For the project overview, backend setup, API endpoints and the full list of pages, see the **[main README](../../README.md)**.

## Run it

The backend must be running on `http://localhost:8080` (see the main README).

```bash
npm install
npm run dev
```

Then open `http://localhost:5173`.

After adding, renaming or deleting files, restart the dev server (`Ctrl + C`, then `npm run dev`).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Folder structure

```text
src/
├── App/          # App.jsx: routes for logged-out and logged-in users
├── Context/      # Login session stored in a cookie (setSession, getSession, logout)
├── common/       # constants.jsx: API base URL and form field limits
├── util/         # ApiUtil.jsx: all calls to the backend
├── user/         # Login, SignUp, VerifyEmail, ResetEmailLink, ResetPassword
├── components/
│   ├── Header/               # Navigation bar and page layout
│   ├── WelcomePage/          # Welcome carousel
│   ├── CurrentWeatherData/   # Weather search and the weather card (with favourite star)
│   ├── HistoryWeatherData/   # The user's saved weather history
│   ├── FavouriteCities/      # Favourites page and favourite city cards
│   ├── LoadingIndicator/     # Spinner shown while data loads
│   └── TokenExpirationPage/  # Shown when the login token has expired
└── images/       # Background and logo images
```

## Conventions

- Components that contain JSX must use the `.jsx` extension. Vite won't compile JSX in `.js` files.
- Use `className` and `htmlFor` in JSX, not `class` and `for`.
- Give every `<button>` a `type`: `submit` inside forms, `button` everywhere else.
- Style with Tailwind CSS classes. Shared styles and custom animations go in `src/index.css`.
- Add new backend calls to `src/util/ApiUtil.jsx`, and pass the token through `frameToken`.
