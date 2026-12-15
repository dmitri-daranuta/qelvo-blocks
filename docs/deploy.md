# Deploy

`build/` and `vendor/` are not in Git, so the server needs them built.

Run `npm ci && npm run build` in your deployment pipeline, or commit `build/`
in the project repository if the server has no build step. Deploy `build/`
with the plugin and leave `node_modules/` out.

If `require` in `composer.json` lists a library (see
[PHP libraries](architecture.md#php-libraries)), also run:

```sh
composer install --no-dev --optimize-autoloader
```

`--no-dev` leaves the development tools out. Without libraries the plugin
needs no `vendor/` folder.

Deploy the plugin before, or together with, a theme that relies on its
blocks. A theme release never needs the plugin to load, but content that
uses a dynamic block renders nothing while the plugin is inactive.
