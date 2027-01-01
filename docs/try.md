# Try Indiekit

The quickest way to see Indiekit working is the [Indiekit quickstart](https://github.com/getindiekit/indiekit-quickstart). It runs a complete IndieWeb site, built with the [Indiekit Eleventy theme](https://github.com/getindiekit/indiekit-theme-eleventy), with Indiekit, MongoDB and HTTPS in front of it, on your own computer or any server with Docker.

## Requirements

- [Docker](https://docs.docker.com/get-docker/) with Docker Compose
- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org) 20 or later, for the setup script

## Two steps

1. Clone the quickstart, including the theme:

   ```sh
   git clone --recurse-submodules https://github.com/getindiekit/indiekit-quickstart
   cd indiekit-quickstart
   ```

2. Answer a few questions, then start:

   ```sh
   ./bootstrap
   docker compose up -d
   ```

`bootstrap` asks for your site’s URL, a password for Indiekit, and whether to start with the demo or an empty site. To try it on your own computer, press Enter at the first question to accept `http://quickstart.localhost`.

The first time takes a few minutes. If Docker cannot download Indiekit’s image, it says so and builds the same release instead.

## Start with the demo

The demo has posts of every type, with photos, replies and sample data for the optional plugins. You can [see it online](https://quickstart.rmendes.net) first. When you have seen enough, make it your own site:

```sh
./bootstrap --clean
docker compose up -d
```

This removes the samples and asks who you are. Your password and the posts you wrote stay.

## First steps

- Open your site’s URL to see your new website.
- Sign in to Indiekit at `/posts` on that URL, with the password you chose, and publish your first post. It appears on your site a few moments later.
- Use any [Micropub client](/clients): sign in with your site’s URL and the client finds Indiekit by itself.

## Bring your own generator

Already have a website, or prefer another static site generator? These template repositories each pair Indiekit with a generator, so that a post appears at the URL Indiekit reports:

- [Eleventy starter](https://github.com/getindiekit/eleventy-starter)
- [Hugo starter](https://github.com/getindiekit/hugo-starter)
- [Jekyll starter](https://github.com/getindiekit/jekyll-starter)

To configure Indiekit yourself, start from the [example configuration](https://github.com/getindiekit/example-config), or follow [Get started](/get-started).

## Find out more

The [quickstart’s README](https://github.com/getindiekit/indiekit-quickstart#readme) explains how to update it, where your content lives, and how to add optional plugins.
