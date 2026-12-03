# Daylight

A cheerful, responsive to-do list that helps you plan one small win at a time. Tasks are saved in your browser with `localStorage`; no account or server is needed.

## Features

- Create tasks with a title, optional notes, due date, and priority.
- Edit task details, mark tasks complete or incomplete, and delete tasks.
- Filter by all tasks, today, upcoming, or completed; search and sort your list.
- Track today's progress and keep your task list after refreshing the page.
- Use the app on desktop or mobile. No install or build step is required.

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static file server. For example:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Screenshot

![Daylight to-do app running in a desktop browser](daylight-screenshot.png)

## Google AI Studio prompt

Paste this prompt into Google AI Studio to generate the application:

> Build a polished, responsive personal to-do list web app named “Daylight” using plain HTML, CSS, and vanilla JavaScript. Keep the app self-contained and runnable as a static site without a backend, build step, API key, or external JavaScript libraries. Use browser localStorage for persistence and seed a few friendly example tasks on first launch. Include full CRUD: quickly create a task, create and edit a task with a title, optional notes, due date and low/medium/high priority, toggle its completion, and delete it. Add All tasks, Today, Upcoming, and Completed filters, text search, sorting by due date/priority/recently added, and a daily completion progress indicator. Make the interface warm, calm, accessible, and mobile responsive, with an elegant lavender accent, clear empty states, accessible labels and feedback. Escape user-entered text before rendering it. Organize the source into index.html, styles.css, and app.js, and include instructions for running it locally.

## Publish on GitHub

Create a GitHub repository, then run these commands from this folder (replace the URL with your repository's URL):

```sh
git init
git add index.html styles.css app.js README.md
git commit -m "Build Daylight to-do app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/daylight-todo.git
git push -u origin main
```

GitHub Pages can host the app: in the repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
