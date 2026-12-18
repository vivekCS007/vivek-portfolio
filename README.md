# Vivek Sharma · Portfolio

This React and Vite project runs locally on Ubuntu. It can also publish to GitHub Pages, with a GitHub Actions workflow for automatic updates. You need no coding platform credentials, external database or separate server account.

## Run on Ubuntu

Use Node.js 22.12 or newer and npm. In the folder containing this README and package.json, run the following commands.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Save an edit in your editor to see the result. Stop the dev server with Ctrl+C. Local use needs no GitHub setup. Open **Coding** to see the graphs. The first refresh can take a few seconds.

## Publish with GitHub Pages

1. Review the included resume before publishing. It contains your phone number. Anyone who can access the site can download it.
2. Create an empty public repository on GitHub, for example `vivek-portfolio`. Push the contents of the extracted project so that both `.github/workflows/portfolio.yml` and `package.json` sit at the repository root. On Ubuntu use Ctrl+H to see hidden folders. If using the commands below, use the URL of your own empty repository.
3. In that repository open **Settings → Pages → Build and deployment**. Set **Source** to **GitHub Actions**. Skip the suggested starter workflows because this project includes one.
4. Open **Actions → Portfolio → Run workflow**, select the default branch and confirm. This also retries the initial deployment if the first push ran before Pages was enabled.
5. Open the link in the successful **publish** job and check **Coding → Last synced** on each tab. The workflow updates the public site without using your computer.

For a new repository named `vivek-portfolio` on your account, run these commands from the extracted folder. If you already have a repository, use your existing Git workflow instead.

```sh
git init -b main
git add .
git commit -m "Add React portfolio and automated coding stats"
git remote add origin https://github.com/vivekCS007/vivek-portfolio.git
git push -u origin main
```

The workflow runs on pushes to the default branch, manual runs and a six-hour schedule. Scheduled jobs can start late. GitHub automatically disables scheduled runs on public repositories after 60 days without repository activity. If this happens, open **Actions → Portfolio → Enable workflow** and run it once. See [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [scheduled workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

## Where to edit

Start with **src/data**. The page, command palette and terminal use the same project list.

| Change | File |
| --- | --- |
| Name, contact, bio, school, city, setup and awards | `src/data/profile.js` |
| Project order, descriptions, tools, links, selected commits | `src/data/projects.js` |
| SkillSync pipeline and GPT model walkthrough | `src/data/explorers.js` |
| Your three handles and public profile links | `src/data/platforms.js` |
| Coding table and chart | `src/sections/Coding.jsx` and `src/features/coding/` |
| Platform queries, parsing and validation | `server/providers.mjs` and `src/features/coding/stats.js` |
| Per-profile storage and refresh | `server/sync.mjs` and `server/file-stats.mjs` |
| Refresh schedule | `.github/workflows/portfolio.yml` |
| Replace the PDF with one of the same name | `public/Vivek-Sharma-Resume.pdf` |
| Replace your portrait | `public/vivek.png` |
| Browser title, description, favicon and social metadata | `index.html` and `public/mark.svg` |
| Colors, type, page layout, portrait crop and breakpoints | `src/styles/site.css` |
| Setup, project artwork, chart and header refinements | `src/styles/sections.css` |
| Dialog and terminal appearance | `src/styles/tools.css` |
| Page order | `src/App.jsx` |
| Section content and layout | `src/sections/` |
| Header, dialog, brand icons and Fastfetch | `src/components/` |
| Keyboard shortcuts, navigation, theme and clipboard | `src/hooks/usePortfolio.js` |
| Supported terminal commands | `src/features/terminal/commands.js` |
| Palette actions | `src/features/palette/Palette.jsx` |
| Interactive diagrams and project covers | `src/features/projects/` |

If you change the resume filename, update the profile path, the no-script link in index.html and the download name in the header and hook. The existing portrait has a transparent background. A similarly cropped transparent PNG works best. The page uses CSS to apply monochrome and halftone effects.

## Add a project

Copy an entry in `projects` for a featured project or `moreProjects` for a compact entry. Fill it with your own links. Use a unique lowercase ID with no spaces. The ID doubles as the URL fragment and terminal folder. This is the minimum shape of a compact entry, with example values to replace.

```js
{
  id: 'myproject',
  title: 'My project',
  description: 'Describe what you built, who uses it and one specific decision.',
  source: repo('my-repository'),
}
```

For a featured entry, include `category`, `tech` as an array of strings and `details` as an array of paragraphs. Omit `live` if there is no demo. Leave out `art` to get a simple title cover. Only add `interactive` and `action` if you have implemented a matching explorer. All projects appear in the palette and terminal automatically.

## How automatic updates work

The website and the terminal command `cat achievements.txt` share the same totals. The combined count adds all three profiles and can count a problem twice if you solved it on two sites. The original resume is separate.

- [LeetCode](https://leetcode.com/u/vivek_sharma_007/) supplies the accepted problem count, badge, rating and attended contests through its public GraphQL endpoint.
- [Codeforces](https://codeforces.com/profile/KyokaSuiGetsu) supplies rating changes via `user.rating`. When the all-time count is inaccessible, the site marks the count with ≈. It adds each first public accepted submission after the last verified total once, using the contest ID and problem index. Private solves can be missed. The next readable profile replaces the estimate. If the public submissions list reaches 10,000 entries, this fallback stops to prevent double counting.
- [CodeChef](https://www.codechef.com/users/arrancar) supplies the solved count, rating, provisional flag and contest history through its public profile.

Choose a platform, then use the chart, slider or arrow keys to inspect one rated contest at a time. The date below each graph belongs to that platform’s last successful update. The initial offline data in `src/data/snapshot.js`, `contests.js` and `verified-history.js` needs no ongoing edits. If you change a handle, its old history is excluded and a successful sync is required to populate the new account.

The GitHub Actions workflow is scheduled for 05:47, 11:47, 17:47 and 23:47 IST. It restores the last cached results and runs the tests. Each build queries the profiles independently and writes `dist/coding-stats.json`. Only `dist/` is deployed. The project uses relative URLs for GitHub Pages subfolders. The workflow makes no commits to your repository.

Profiles that time out or return invalid or truncated data keep their previous readings and timestamps. If GitHub's cache expires, the bundled snapshot is available. The browser also keeps the latest valid result for each handle when storage is available. Visitors fetch the JSON on page load and every 15 minutes while the page is visible. The graph always shows the timestamp of the selected platform. Check the workflow's build logs if a platform stays stale. Public data formats or availability may change over time.

### Local commands

- `npm run dev` or `npm start` serves the portfolio locally. A request from a visible page refreshes the profiles when the local server starts and then at most once every six hours. A partial failure shortens the retry interval to ten minutes. No refresh runs while your computer is off.
- `npm run stats:check` queries all platforms and prints a diagnostic table without writing any data.
- `npm run stats:sync` updates the local cache in `.cache/`. This folder is ignored by Git.
- `npm run build` builds the website and writes an updated JSON file into `dist/`. `npm run preview` serves that static build. On other static hosts you need to schedule your own builds and deployments for ongoing updates.
- `npm run standalone` builds a single offline HTML snapshot with its resume, fonts and current graph data embedded. It cannot schedule future updates.

## Shortcuts and behavior

- Ctrl+K or Cmd+K opens the command palette. Type to filter, then use Up, Down and Enter.
- The backtick key opens the portfolio terminal. Press Escape to close an open dialog.
- Try `help`, `fastfetch`, `ls projects`, `cd skillsync`, `cat README.md`, `git log`, `history` or `sudo hire vivek`. Tab completes commands. Up and Down recall input.
- The shell only recognizes local commands. It has no access to a real machine. Closing it discards the session.
- The theme preference stays in the browser. If clipboard permissions are unavailable, copy the address from the contact section.
- The SkillSync and GPT-2 diagrams explain the code. They never submit candidate data, send prompts or run model inference.

## Test and build

```sh
npm test
npm run build
npm run preview
```

The production output is in `dist/`. Use `npm run standalone` to regenerate both the build and a portable `standalone.html`. That file includes an embedded PDF and opens directly from disk. Use the source files for edits. The next build overwrites generated output.

## Optional GitHub drafts

The `docs` directory includes a proposed profile README, a notebook README and suggested pins. These drafts are separate from the site and are excluded from the deployed build. Review them before use. Dependencies and font licenses are included with the site in `public`.
